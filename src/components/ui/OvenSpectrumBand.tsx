import { RevealOnScroll } from "./RevealOnScroll";

interface OvenSpectrumBandProps {
  compact?: boolean;
  accentColor?: string;
}

/**
 * Faixa gráfica proprietária "Espectro do Forno & Comanda Viva":
 * 6 degraus cromáticos nítidos em paleta quente de ateliê.
 */
export function OvenSpectrumBand({
  compact = false,
  accentColor,
}: OvenSpectrumBandProps) {
  const strips = [
    {
      color: "#FAF6F0",
      height: compact ? "h-1" : "h-2",
      label: "Papel manteiga",
    },
    {
      color: "#F3ECE2",
      height: compact ? "h-1.5" : "h-2.5",
      label: "Areia baunilha",
    },
    {
      color: "#E2C39C",
      height: compact ? "h-1.5" : "h-3",
      label: "Caramelo dourado",
    },
    {
      color: "#B86B4B",
      height: compact ? "h-2" : "h-3.5",
      label: "Cacau tostado",
    },
    {
      color: accentColor || "#8C3B2B",
      height: compact ? "h-2" : "h-4",
      label: "Terracota / Marca",
    },
    {
      color: "#1A1816",
      height: compact ? "h-2.5" : "h-5",
      label: "Carvão espresso",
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
