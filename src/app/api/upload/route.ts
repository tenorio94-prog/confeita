import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { isBillingGatewayConfigured } from "@/lib/billing";
import {
  detectImageMimeFromBytes,
  isR2Configured,
  MAX_D1_MEDIA_BYTES,
  saveMediaObject,
} from "@/lib/media-storage";
import { getTenantBillingStateFromDb } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { assertSameOrigin, rejectDemoMutation } from "@/lib/security";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: Request) {
  try {
    const csrfError = assertSameOrigin(request);
    if (csrfError) return csrfError;

    const rl = await checkRateLimit(request, {
      scope: "upload",
      limit: 30,
      windowSec: 900,
    });
    if (!rl.allowed) {
      return rateLimitResponse(
        rl.retryAfterSec,
        "Muitos envios de foto seguidos. Aguarde alguns minutos."
      );
    }

    const session = await requireSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Crie sua conta grátis para enviar fotos.", requiresAuth: true },
        { status: 401 }
      );
    }
    const demoError = rejectDemoMutation(session.tenant.isDemo);
    if (demoError) return demoError;

    if (!isR2Configured()) {
      const billing = await getTenantBillingStateFromDb(
        session.tenant,
        isBillingGatewayConfigured()
      );
      const maxAssets = billing.isUnlimited ? 150 : 30;
      const currentAssets = await prisma.mediaAsset.count({
        where: { tenantId: session.tenant.id },
      });
      if (currentAssets >= maxAssets) {
        return NextResponse.json(
          { error: `Você atingiu o limite de ${maxAssets} fotos no seu plano atual.` },
          { status: 403 }
        );
      }
    }

    const contentLengthHeader = Number(request.headers.get("content-length"));
    if (
      Number.isFinite(contentLengthHeader) &&
      contentLengthHeader > 2.5 * 1024 * 1024
    ) {
      return NextResponse.json(
        { error: "A imagem deve ter no máximo 2 MB após compressão." },
        { status: 413 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof Blob) || file.size <= 0) {
      return NextResponse.json(
        { error: "Selecione uma imagem válida." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "A imagem deve ter no máximo 2 MB após compressão." },
        { status: 413 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectImageMimeFromBytes(bytes);
    if (!detected) {
      return NextResponse.json(
        { error: "Formato não suportado. Envie uma imagem WebP, JPEG ou PNG." },
        { status: 400 }
      );
    }

    try {
      const saved = await saveMediaObject({
        tenantId: session.tenant.id,
        bytes,
        contentType: detected.contentType,
        extension: detected.extension,
      });

      return NextResponse.json(
        {
          ok: true,
          url: saved.url,
          key: saved.key,
          sizeBytes: bytes.byteLength,
          contentType: detected.contentType,
          storage: saved.storage,
        },
        { status: 201 }
      );
    } catch (err) {
      if (err instanceof Error && err.message === "MEDIA_TOO_LARGE_FOR_D1") {
        return NextResponse.json(
          {
            error: `A imagem ficou acima de ${Math.round(
              MAX_D1_MEDIA_BYTES / 1024
            )} KB. Tente outra foto ou recorte mais próximo.`,
          },
          { status: 413 }
        );
      }
      throw err;
    }
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Não foi possível enviar a foto agora." },
      { status: 500 }
    );
  }
}
