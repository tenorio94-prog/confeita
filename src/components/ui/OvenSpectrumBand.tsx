import { RevealOnScroll } from "./RevealOnScroll";

interface OvenSpectrumBandProps {
  compact?: boolean;
  accentColor?: string;
}

/**
 * Faixa gráfica proprietária "Espectro do Forno & Porcelana":
 * 6 degraus cromáticos nítidos inspirados na geometria do Mistral AI,
 * traduzidos para a paleta quente de ateliê e porcelana do Confeita.
 */
export function OvenSpectrumBand({
  compact = false,
  accentColor,
}: OvenSpectrumBandProps) {
  const strips = [
    {
      color: "oklch(0.965 0.012 85)",
      height: compact ? "h-1" : "h-2",
      label: "Creme papel",
    },
    {
      color: "oklch(0.915 0.048 86)",
      height: compact ? "h-1.5" : "h-2.5",
      label: "Manteiga de baunilha",
    },
    {
      color: "oklch(0.76 0.115 68)",
      height: compact ? "h-1.5" : "h-3",
      label: "Caramelo dourado",
    },
    {
      color: "oklch(0.56 0.14 28)",
      height: compact ? "h-2" : "h-3.5",
      label: "Terracota & framboesa",
    },
    {
      color: accentColor || "oklch(0.47 0.175 262)",
      height: compact ? "h-2" : "h-4",
      label: "Porcelana / Marca",
    },
    {
      color: "oklch(0.20 0.018 55)",
      height: compact ? "h-2.5" : "h-5",
      label: "Espresso",
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden border-t border-[var(--border-warm)] bg-[var(--bg-page)]"
    >
      <RevealOnScroll className="w-full flex flex-col">
        {strips.map((strip, idx) => (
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
