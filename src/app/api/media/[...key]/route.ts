import { readMediaObject } from "@/lib/media-storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  try {
    const { key } = await context.params;
    const joinedKey = (key || []).join("/");
    const obj = await readMediaObject(joinedKey);
    if (!obj) {
      return new Response("Not Found", { status: 404 });
    }

    const ifNoneMatch = request.headers.get("if-none-match");
    if (ifNoneMatch && ifNoneMatch === obj.etag) {
      return new Response(null, {
        status: 304,
        headers: {
          ETag: obj.etag,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const body = obj.bytes.buffer.slice(
      obj.bytes.byteOffset,
      obj.bytes.byteOffset + obj.bytes.byteLength
    ) as ArrayBuffer;

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": obj.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: obj.etag,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (err) {
    console.error("GET /api/media/[...key] error:", err);
    return new Response("Internal Server Error", { status: 500 });
  }
}
