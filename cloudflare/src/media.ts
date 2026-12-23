import { createHash } from 'node:crypto';
import { readMediaToken, type MediaPayload, type MediaVariant } from './backend/shared/media-token.ts';
import type { Env } from './types';
import { mediaPolicies } from './media-policies';
import { rateLimitsDisabled } from './rate-limit';

const VARIANTS = new Set<MediaVariant>(['avatar', 'full', 'thumbnail']);

function cloudinarySourceUrl(publicId: string, env: Env) {
  const deliveryPath = `${publicId}.webp`;
  const signature = createHash('sha1')
    .update(`${deliveryPath}${env.CLOUDINARY_API_SECRET}`)
    .digest('base64url')
    .slice(0, 8);
  const encodedPublicId = publicId.split('/').map(encodeURIComponent).join('/');
  const baseUrl = env.CLOUDINARY_DELIVERY_BASE_URL?.replace(/\/+$/u, '')
    || `https://res.cloudinary.com/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}`;
  return `${baseUrl}/image/authenticated/s--${signature}--/${encodedPublicId}.webp`;
}

function mediaCacheKey(publicId: string, variant: MediaVariant, revision: number) {
  const digest = createHash('sha256').update(publicId).digest('base64url');
  return new Request(
    `https://novae-media-cache.invalid/policy-${revision}/${digest}/${variant}`,
  );
}

function browserResponse(response: Response, payload: MediaPayload, variant: MediaVariant, cacheStatus: 'hit' | 'miss', browserSeconds: number) {
  const headers = new Headers(response.headers);
  const remainingSeconds = payload.expiresAt ? Math.max(0, payload.expiresAt - Math.floor(Date.now() / 1000)) : browserSeconds;
  const maxAge = Math.min(browserSeconds, remainingSeconds);
  headers.delete('set-cookie');
  headers.set(
    'cache-control',
    payload.private
      ? 'private, no-store'
      : `public, max-age=${maxAge}, ${payload.expiresAt === 0 && variant === 'avatar' && maxAge > 0 ? 'immutable' : 'must-revalidate'}`,
  );
  headers.set('cross-origin-resource-policy', 'cross-origin');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('x-novae-media-cache', cacheStatus);
  return new Response(response.body, {
    headers,
    status: response.status,
    statusText: response.statusText,
  });
}

function imageFetchOptions(variant: MediaVariant) {
  if (variant === 'full') return {};
  const image = variant === 'avatar'
    ? { fit: 'cover', format: 'webp', height: 96, quality: 75, width: 96 }
    : { fit: 'cover', format: 'webp', height: 240, quality: 75, width: 320 };
  return { cf: { image } } as RequestInit;
}

export async function handleMedia(request: Request, env: Env, token: string, rawVariant: string, ctx: Pick<ExecutionContext, 'waitUntil'>) {
  const clientIp = request.headers.get('cf-connecting-ip')?.trim() || 'unknown';
  const variant = VARIANTS.has(rawVariant as MediaVariant) ? rawVariant as MediaVariant : null;
  const payload = readMediaToken(token, env.MEDIA_SIGNING_SECRET);
  if (!variant || !payload) {
    if (rateLimitsDisabled(env)) return new Response(null, { status: 404 });
    const invalidLimit = await env.MEDIA_INVALID_IP_RATE_LIMITER.limit({ key: `invalid-media:${clientIp}` });
    return invalidLimit.success
      ? new Response(null, { status: 404 })
      : new Response(null, { status: 429, headers: { 'retry-after': '60' } });
  }
  if (!rateLimitsDisabled(env)) {
    const rateLimit = await env.MEDIA_USER_RATE_LIMITER.limit({ key: payload.rateLimitKey });
    if (!rateLimit.success) {
      return new Response(null, { status: 429, headers: { 'retry-after': '60' } });
    }
  }

  const workerCache = (caches as CacheStorage & { default?: Cache }).default;
  const { revision, values } = await mediaPolicies(env);
  const browserSeconds = variant === 'avatar' ? values.avatarBrowserSeconds : values.mediaBrowserSeconds;
  const edgeSeconds = variant === 'avatar' ? values.avatarEdgeSeconds : values.mediaEdgeSeconds;
  const cacheKey = mediaCacheKey(payload.publicId, variant, revision);
  const cached = await workerCache?.match(cacheKey).catch(() => undefined);
  if (cached) {
    const response = browserResponse(cached, payload, variant, 'hit', browserSeconds);
    return request.method === 'HEAD' ? new Response(null, response) : response;
  }

  const upstream = await fetch(
    cloudinarySourceUrl(payload.publicId, env),
    { ...imageFetchOptions(variant), signal: AbortSignal.timeout(15_000) },
  );
  if (!upstream.ok) return new Response(null, { status: upstream.status });
  const cacheHeaders = new Headers(upstream.headers);
  cacheHeaders.delete('set-cookie');
  cacheHeaders.set('cache-control', `public, max-age=${edgeSeconds}`);
  const cacheable = new Response(upstream.clone().body, {
    headers: cacheHeaders,
    status: upstream.status,
    statusText: upstream.statusText,
  });
  if (workerCache && edgeSeconds > 0) {
    ctx.waitUntil(workerCache.put(cacheKey, cacheable).catch(() => undefined));
  }
  const response = browserResponse(upstream, payload, variant, 'miss', browserSeconds);
  return request.method === 'HEAD' ? new Response(null, response) : response;
}
