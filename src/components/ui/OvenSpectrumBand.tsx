import { RevealOnScroll } from "./RevealOnScroll";

const SPECTRUM_STRIPS = [
  { color: "oklch(0.965 0.012 85)", height: "h-2", label: "Creme papel" },
  { color: "oklch(0.915 0.048 86)", height: "h-2.5", label: "Manteiga de baunilha" },
  { color: "oklch(0.76 0.115 68)", height: "h-3", label: "Caramelo dourado" },
  { color: "oklch(0.56 0.14 28)", height: "h-3.5", label: "Terracota & framboesa" },
  { color: "oklch(0.47 0.175 262)", height: "h-4", label: "Azul-louça" },
  { color: "oklch(0.20 0.018 55)", height: "h-5", label: "Espresso" },
] as const;

/**
 * Faixa gráfica proprietária "Espectro do Forno & Porcelana":
 * 6 degraus cromáticos nítidos inspirados na geometria do Mistral AI,
 * traduzidos para a paleta quente de ateliê e porcelana do Confeita.
 */
export function OvenSpectrumBand() {
  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden border-t border-[var(--border-warm)] bg-[var(--bg-page)]"
    >
      <RevealOnScroll className="w-full flex flex-col">
        {SPECTRUM_STRIPS.map((strip, idx) => (
          <div
            key={strip.label}
            className={`spectrum-strip w-full ${strip.height}`}
            style={
              {
                backgroundColor: strip.color,
                "--strip-delay": `${idx * 40}ms`,
              } as React.CSSProperties
            }
          />
        ))}
      </RevealOnScroll>
    </div>
  );
}
