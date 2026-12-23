import { requireEnv } from "./env.ts";
import { createMediaRateLimitKey, createMediaToken, type MediaVariant } from "./media-token.ts";

// Only versioned public avatars are permanent. Content visibility can change.
const AVATAR_CACHE_EXPIRY_MS = Date.parse("9999-12-31T23:59:59.000Z");
const MEDIA_LIFETIME_SECONDS = 15 * 60;
const MEDIA_EXPIRY_BUCKET_SECONDS = 5 * 60;

function deliveryExpirySeconds() {
  const minimumExpiry = Math.floor(Date.now() / 1000) + MEDIA_LIFETIME_SECONDS;
  return Math.ceil(minimumExpiry / MEDIA_EXPIRY_BUCKET_SECONDS)
    * MEDIA_EXPIRY_BUCKET_SECONDS;
}

export async function createMediaDeliveryUrl(
  publicId: string,
  variant: MediaVariant,
  privateDelivery: boolean,
  rateLimitIdentifier: string,
) {
  const permanentAvatar = !privateDelivery && variant === "avatar" && publicId.startsWith("srp/avatars/");
  const expiresAt = permanentAvatar ? 0 : deliveryExpirySeconds();
  const secret = requireEnv("MEDIA_SIGNING_SECRET");
  const token = createMediaToken({
    expiresAt,
    private: privateDelivery,
    publicId,
    rateLimitKey: createMediaRateLimitKey(rateLimitIdentifier, secret),
    version: 2,
  }, secret);
  const workerUrl = requireEnv("PUBLIC_API_URL").replace(/\/+$/u, "");
  return {
    expiresAtMs: expiresAt ? expiresAt * 1000 : AVATAR_CACHE_EXPIRY_MS,
    url: `${workerUrl}/v1/media/${token}/${variant}`,
  };
}

export async function createMediaDeliveryUrls(
  publicId: string,
  privateDelivery: boolean,
  rateLimitIdentifier: string,
) {
  const [full, thumbnail] = await Promise.all([
    createMediaDeliveryUrl(publicId, "full", privateDelivery, rateLimitIdentifier),
    createMediaDeliveryUrl(publicId, "thumbnail", privateDelivery, rateLimitIdentifier),
  ]);
  return {
    expiresAtMs: Math.min(full.expiresAtMs, thumbnail.expiresAtMs),
    fullUrl: full.url,
    thumbnailUrl: thumbnail.url,
  };
}
