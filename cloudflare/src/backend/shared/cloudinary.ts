import { createHash } from "node:crypto";
import { constantTimeEqual } from "./constant-time-equal.ts";
import { optionalEnv, requireEnv } from "./env.ts";

export const CLOUDINARY_IMAGE_UPLOAD_PRESET = "srp-secure-images";

export function cloudinaryApiBaseUrl() {
  return optionalEnv("CLOUDINARY_API_BASE_URL").replace(/\/+$/u, "") || "https://api.cloudinary.com";
}

export function cloudinaryImageUploadUrl(cloudName: string) {
  return `${cloudinaryApiBaseUrl()}/v1_1/${encodeURIComponent(cloudName)}/image/upload`;
}

export function createCloudinaryUploadSignature(params: Record<string, string>) {
  const apiSecret = requireEnv("CLOUDINARY_API_SECRET");
  const payload = Object.entries(params)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1").update(`${payload}${apiSecret}`).digest("hex");
}

export function verifyCloudinaryUploadResponseSignature(
  publicId: string,
  version: number,
  signature: string,
) {
  if (!publicId || !Number.isSafeInteger(version) || version <= 0 || !/^[a-f0-9]{40}$/iu.test(signature)) {
    return false;
  }
  const expected = createCloudinaryUploadSignature({
    public_id: publicId,
    version: String(version),
  });
  return constantTimeEqual(expected, signature);
}

export async function getCloudinaryAuthenticatedImageMetadata(publicId: string) {
  const cloudName = requireEnv("CLOUDINARY_CLOUD_NAME");
  const apiKey = requireEnv("CLOUDINARY_API_KEY");
  const apiSecret = requireEnv("CLOUDINARY_API_SECRET");
  const encodedPublicId = publicId.split("/").map((part) => encodeURIComponent(part)).join("/");
  const response = await fetch(
    `${cloudinaryApiBaseUrl()}/v1_1/${cloudName}/resources/image/authenticated/${encodedPublicId}`,
    {
      headers: { authorization: `Basic ${btoa(`${apiKey}:${apiSecret}`)}` },
      signal: AbortSignal.timeout(8_000),
    },
  );
  if (!response.ok) throw new Error(`cloudinary-resource-lookup:${response.status}`);
  return await response.json() as Record<string, unknown>;
}

export async function uploadCloudinaryAuthenticatedImage(publicId: string, source: string | Blob) {
  const cloudName = requireEnv("CLOUDINARY_CLOUD_NAME");
  const apiKey = requireEnv("CLOUDINARY_API_KEY");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const params = {
    allowed_formats: "jpg,jpeg,png,webp",
    format: "webp",
    overwrite: "false",
    public_id: publicId,
    timestamp,
    type: "authenticated",
  };
  const body = new FormData();
  body.set("file", source);
  body.set("api_key", apiKey);
  for (const [key, value] of Object.entries(params)) {
    body.set(key, value);
  }
  body.set("signature", createCloudinaryUploadSignature(params));

  const response = await fetch(
    cloudinaryImageUploadUrl(cloudName),
    { method: "POST", body, signal: AbortSignal.timeout(20_000) },
  );
  if (!response.ok) {
    throw new Error(`Cloudinary avatar upload failed: ${response.status} ${await response.text()}`);
  }
}

export async function deleteCloudinaryAsset(publicId: string) {
  const cloudName = requireEnv("CLOUDINARY_CLOUD_NAME");
  const apiKey = requireEnv("CLOUDINARY_API_KEY");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const params = {
    invalidate: "true",
    public_id: publicId,
    timestamp,
    type: "authenticated",
  };
  const body = new URLSearchParams({
    ...params,
    api_key: apiKey,
    signature: createCloudinaryUploadSignature(params),
  });
  const response = await fetch(
    `${cloudinaryApiBaseUrl()}/v1_1/${cloudName}/image/destroy`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      signal: AbortSignal.timeout(15_000),
    },
  );

  if (!response.ok) {
    throw new Error(`Cloudinary delete failed: ${response.status} ${await response.text()}`);
  }

  const result = await response.json() as Record<string, unknown>;
  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(`Cloudinary delete returned ${String(result.result ?? "unknown")}`);
  }
}
