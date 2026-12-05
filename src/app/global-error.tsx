"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 16px",
          backgroundColor: "#FAF6F0",
          color: "#1A1816",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
        className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#FAF6F0] text-[#1A1816] font-sans"
      >
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            borderRadius: "24px",
            backgroundColor: "#FFFFFF",
            border: "1px solid #E8E0D5",
            padding: "28px",
            textAlign: "center",
            boxSizing: "border-box",
          }}
          className="w-full max-w-md rounded-3xl bg-white border border-[#E8E0D5] p-7 text-center space-y-4"
        >
          <h1
            style={{ margin: "0 0 8px", fontSize: "24px", fontWeight: 700 }}
            className="text-2xl font-bold"
          >
            Ops! Algo saiu do ponto
          </h1>
          <p
            style={{ margin: "0 0 18px", fontSize: "14px", color: "#5C554E" }}
            className="text-sm text-[#5C554E]"
          >
            Recarregue a página para continuar usando o Confeita.
          </p>
          <div style={{ display: "grid", gap: "8px" }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                width: "100%",
                minHeight: "46px",
                borderRadius: "12px",
                backgroundColor: "#8C3B2B",
                color: "#FAF6F0",
                fontSize: "14px",
                fontWeight: 700,
                border: "none",
                cursor: "pointer",
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#8C3B2B] text-[#FAF6F0] text-sm font-bold cursor-pointer"
            >
              Tentar novamente
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.location.reload();
              }}
              style={{
                width: "100%",
                minHeight: "42px",
                borderRadius: "12px",
                backgroundColor: "transparent",
                color: "#5C554E",
                fontSize: "13px",
                fontWeight: 600,
                border: "1px solid #E8E0D5",
                cursor: "pointer",
              }}
              className="w-full min-h-[42px] rounded-xl border border-[#E8E0D5] text-[#5C554E] text-xs font-semibold cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
