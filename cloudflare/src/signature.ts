import { createHash } from 'node:crypto';
import { constantTimeEqual } from './backend/shared/constant-time-equal.ts';

export function verifyCloudinarySignature(request: Request, body: Uint8Array, secret: string) {
  const signature = request.headers.get('x-cld-signature') ?? '';
  const timestamp = request.headers.get('x-cld-timestamp') ?? '';
  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds) || Math.abs(Math.floor(Date.now() / 1000) - timestampSeconds) > 3600) {
    return false;
  }
  const expected = createHash('sha1').update(body).update(`${timestamp}${secret}`).digest('hex');
  return constantTimeEqual(expected, signature);
}
