import { useId } from "react";

interface AtelierStampProps {
  variant?: "circular" | "rect";
  label?: string;
  color?: string;
  spin?: boolean;
  className?: string;
}

/** Carimbo vetorial de ateliê em SVG leve (circular ou retangular tipográfico). */
export function AtelierStamp({
  variant = "circular",
  label = "FEITO COM CARINHO · SOB ENCOMENDA · ",
  color = "var(--brand)",
  spin = false,
  className = "",
}: AtelierStampProps) {
  const pathId = useId().replace(/:/g, "");

  if (variant === "rect") {
    return (
      <span
        aria-label={label}
        style={{ color, borderColor: color }}
        className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md border-[1.5px] text-[10px] font-bold uppercase tracking-[0.14em] tabular-nums whitespace-nowrap opacity-85 -rotate-6 select-none ${className}`}
      >
        {label}
      </span>
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{ color }}
      className={`w-20 h-20 sm:w-24 sm:h-24 opacity-80 select-none ${
        spin ? "stamp-spin-slow" : "-rotate-6"
      } ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
        <defs>
          <path
            id={pathId}
            d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        <circle
          cx="60"
          cy="60"
          r="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 3"
          strokeOpacity="0.55"
        />
        <text
          fill="currentColor"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="2.2"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {label}
          </textPath>
        </text>
        <path
          d="M60 47 L63 57 L73 60 L63 63 L60 73 L57 63 L47 60 L57 57 Z"
          fill="currentColor"
          fillOpacity="0.85"
        />
      </svg>
    </div>
  );
}

/** Divisória picotada de comanda com dois entalhes semicirculares laterais. */
export function TicketNotchDivider({
  notchBg = "var(--bg-page)",
  className = "",
}: {
  notchBg?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center my-1 ${className}`}
    >
      <span
        className="w-3.5 h-3.5 rounded-full border border-[var(--border-warm)] -ml-[7px] shrink-0"
        style={{ backgroundColor: notchBg }}
      />
      <div className="flex-1 border-t-[1.5px] border-dashed border-[oklch(0.74_0.02_80)]" />
      <span
        className="w-3.5 h-3.5 rounded-full border border-[var(--border-warm)] -mr-[7px] shrink-0"
        style={{ backgroundColor: notchBg }}
      />
    </div>
  );
}

const MONOGRAM_TONES = [
  { bg: "var(--tint-butter)", ink: "var(--tint-butter-ink)" },
  { bg: "var(--tint-pistachio)", ink: "var(--tint-pistachio-ink)" },
  { bg: "var(--tint-raspberry)", ink: "var(--tint-raspberry-ink)" },
  { bg: "var(--tint-porcelain)", ink: "var(--tint-porcelain-ink)" },
  { bg: "var(--tint-peach)", ink: "var(--tint-peach-ink)" },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum = (sum + name.charCodeAt(i) * (i + 1)) % 997;
  }
  return sum % MONOGRAM_TONES.length;
}

/** Selo tipográfico do cliente em Fraunces Italic sobre tom pastel-quente. */
export function ClientMonogram({
  name,
  size = "sm",
  className = "",
}: {
  name: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  const tone = MONOGRAM_TONES[getToneIndex(name)];
  const sizeCls =
    size === "lg"
      ? "w-[52px] h-[52px] text-xl"
      : "w-10 h-10 text-sm";

  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: tone.bg,
        color: tone.ink,
        borderColor: `color-mix(in oklch, ${tone.ink} 24%, transparent)`,
      }}
      className={`inline-flex items-center justify-center rounded-full border font-display italic font-semibold shrink-0 select-none ${sizeCls} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
