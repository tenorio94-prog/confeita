"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#FAF6F0] text-[#1A1816] font-sans">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#E8E0D5] p-7 text-center space-y-4">
          <h1 className="text-2xl font-bold">Ops! Algo saiu do ponto</h1>
          <p className="text-sm text-[#5C554E]">
            Recarregue a página para continuar usando o Confeita.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="w-full min-h-[46px] rounded-[10px] bg-[#8C3B2B] text-[#FAF6F0] text-sm font-bold cursor-pointer"
          >
            Recarregar página
          </button>
        </div>
      </body>
    </html>
  );
}
