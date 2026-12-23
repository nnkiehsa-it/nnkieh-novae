import { createHmac } from "node:crypto";
import { constantTimeEqual } from "./constant-time-equal.ts";

export type MediaVariant = "avatar" | "full" | "thumbnail";

export interface MediaPayload {
  /** Seconds since the epoch, or 0 for a public avatar that never expires. */
  expiresAt: number;
  private: boolean;
  publicId: string;
  rateLimitKey: string;
  version: 2;
}

const TOKEN_PATTERN = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/u;
const PUBLIC_ID_PATTERN = /^[A-Za-z0-9_./-]{1,500}$/u;
const RATE_LIMIT_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/u;

function sign(encodedPayload: string, secret: string) {
  return createHmac("sha256", secret).update(`novae-media-v2.${encodedPayload}`).digest("base64url");
}

/** Names the viewer an image link was made for without revealing who they are. */
export function createMediaRateLimitKey(identifier: string, secret: string) {
  return createHmac("sha256", secret).update(`novae-media-viewer-v1.${identifier}`).digest("base64url");
}

export function createMediaToken(payload: MediaPayload, secret: string) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encodedPayload}.${sign(encodedPayload, secret)}`;
}

/** The payload of a token this Worker signed that is still valid, or null. */
export function readMediaToken(token: string, secret: string): MediaPayload | null {
  const match = TOKEN_PATTERN.exec(token);
  if (!match) return null;
  const [, encodedPayload, signature] = match;
  if (!constantTimeEqual(sign(encodedPayload, secret), signature)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString()) as MediaPayload;
    if (
      payload.version !== 2
      || typeof payload.private !== "boolean"
      || !Number.isSafeInteger(payload.expiresAt)
      || !PUBLIC_ID_PATTERN.test(payload.publicId)
      || !RATE_LIMIT_KEY_PATTERN.test(payload.rateLimitKey)
      || (payload.expiresAt !== 0 && payload.expiresAt <= Math.floor(Date.now() / 1000))
      || (payload.expiresAt === 0 && (payload.private || !payload.publicId.startsWith("srp/avatars/")))
    ) return null;
    return payload;
  } catch {
    return null;
  }
}
