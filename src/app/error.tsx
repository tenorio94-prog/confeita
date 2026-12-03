"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, MessageCircle, RefreshCw } from "lucide-react";
import { buildSupportWhatsAppUrl } from "@/lib/site";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    fetch("/api/client-error", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: error.message || "Erro inesperado na interface",
        digest: error.digest,
        pathname:
          typeof window !== "undefined" ? window.location.pathname : undefined,
        stack: error.stack?.slice(0, 1500),
      }),
      keepalive: true,
    }).catch(() => undefined);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#FAF6F0] text-[#1A1816]">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E8E0D5] p-7 text-center space-y-5 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold">
            Ops! Algo saiu do ponto
          </h1>
          <p className="text-xs sm:text-sm text-[#5C554E] leading-relaxed">
            Tivemos um imprevisto ao carregar esta tela. Seus pedidos e dados
            continuam salvos com segurança.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full min-h-[46px] rounded-[10px] bg-[#8C3B2B] text-[#FAF6F0] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Tentar novamente</span>
          </button>
          <Link
            href="/"
            className="w-full min-h-[44px] rounded-[10px] border border-[#E8E0D5] text-xs font-bold inline-flex items-center justify-center text-[#1A1816]"
          >
            Voltar ao início
          </Link>
          <a
            href={buildSupportWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[42px] rounded-[10px] text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-[#1F5B40]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Falar com suporte no WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
