import { env } from "cloudflare:workers";
import { prisma } from "./prisma";

interface R2PutOptions {
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
  };
}

interface R2ObjectBodyLike {
  arrayBuffer(): Promise<ArrayBuffer>;
  httpMetadata?: {
    contentType?: string;
  };
  httpEtag?: string;
}

interface R2BucketLike {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: R2PutOptions): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
  delete?(key: string): Promise<void>;
}

const SAFE_MEDIA_KEY_RE =
  /^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.(webp|jpg|jpeg|png)$/;

export const MAX_D1_MEDIA_BYTES = 700 * 1024;

function getR2Bucket(): R2BucketLike | null {
  const workerEnv = env as unknown as { MEDIA_BUCKET?: R2BucketLike };
  return workerEnv?.MEDIA_BUCKET ?? null;
}

export function isR2Configured(): boolean {
  return Boolean(getR2Bucket());
}

export function detectImageMimeFromBytes(
  bytes: Uint8Array
): { contentType: "image/webp" | "image/jpeg" | "image/png"; extension: "webp" | "jpg" | "png" } | null {
  if (bytes.length < 12) return null;

  // RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { contentType: "image/webp", extension: "webp" };
  }

  // JPEG FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: "image/jpeg", extension: "jpg" };
  }

  // PNG 89 50 4E 47
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { contentType: "image/png", extension: "png" };
  }

  return null;
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 8192;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function saveMediaObject(params: {
  tenantId: string;
  bytes: Uint8Array;
  contentType: string;
  extension: "webp" | "jpg" | "png";
}): Promise<{
  key: string;
  url: string;
  storage: "r2" | "d1";
}> {
  const cleanTenant = params.tenantId.replace(/[^a-zA-Z0-9_-]/g, "");
  const idPart = crypto.randomUUID().replace(/-/g, "");
  const key = `${cleanTenant}/${idPart}.${params.extension}`;

  const bucket = getR2Bucket();
  if (bucket) {
    await bucket.put(key, params.bytes, {
      httpMetadata: {
        contentType: params.contentType,
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    return {
      key,
      url: `/api/media/${key}`,
      storage: "r2",
    };
  }

  if (params.bytes.byteLength > MAX_D1_MEDIA_BYTES) {
    throw new Error("MEDIA_TOO_LARGE_FOR_D1");
  }

  await prisma.mediaAsset.create({
    data: {
      tenantId: params.tenantId,
      key,
      contentType: params.contentType,
      sizeBytes: params.bytes.byteLength,
      dataBase64: bytesToBase64(params.bytes),
    },
  });

  return {
    key,
    url: `/api/media/${key}`,
    storage: "d1",
  };
}

export async function readMediaObject(key: string): Promise<{
  bytes: Uint8Array;
  contentType: string;
  etag: string;
} | null> {
  if (!SAFE_MEDIA_KEY_RE.test(key)) return null;

  const bucket = getR2Bucket();
  if (bucket) {
    try {
      const obj = await bucket.get(key);
      if (obj) {
        const ab = await obj.arrayBuffer();
        return {
          bytes: new Uint8Array(ab),
          contentType: obj.httpMetadata?.contentType || "image/webp",
          etag: obj.httpEtag || `"${key}"`,
        };
      }
    } catch {
      // Fall through to D1
    }
  }

  const row = await prisma.mediaAsset.findUnique({
    where: { key },
    select: { id: true, contentType: true, dataBase64: true },
  });
  if (!row) return null;

  return {
    bytes: base64ToBytes(row.dataBase64),
    contentType: row.contentType,
    etag: `"${row.id}"`,
  };
}

export function extractOwnedMediaKey(
  url: string | null | undefined,
  tenantId: string
): string | null {
  if (!url || !url.startsWith("/api/media/")) return null;
  const key = url.slice("/api/media/".length);
  if (!SAFE_MEDIA_KEY_RE.test(key)) return null;
  const cleanTenant = tenantId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!cleanTenant || !key.startsWith(`${cleanTenant}/`)) return null;
  return key;
}

export async function deleteMediaObjectByUrl(
  url: string | null | undefined,
  tenantId: string
): Promise<void> {
  const key = extractOwnedMediaKey(url, tenantId);
  if (!key) return;

  const bucket = getR2Bucket();
  if (bucket?.delete) {
    try {
      await bucket.delete(key);
    } catch {
      // non-fatal
    }
  }

  try {
    await prisma.mediaAsset.deleteMany({
      where: { tenantId, key },
    });
  } catch {
    // non-fatal
  }
}
