import { Flame } from "lucide-react";

interface OvenThermometerProps {
  used: number;
  limit: number;
  dateLabel?: string;
  compact?: boolean;
  customerFriendly?: boolean;
}

/**
 * Termômetro de Forno Vivo:
 * mostra bolinhas de capacidade do dia, destaque âmbar na "Última vaga"
 * e trava visual vermelha quando a agenda estiver cheia.
 */
export function OvenThermometer({
  used,
  limit,
  dateLabel = "Hoje",
  compact = false,
  customerFriendly = false,
}: OvenThermometerProps) {
  const safeLimit = Math.max(1, limit);
  const clampedUsed = Math.max(0, used);
  const remaining = safeLimit - clampedUsed;
  const isFull = remaining <= 0;
  const isLastSlot = remaining === 1;

  const visualDots = Math.min(safeLimit, 8);
  const filledDots = isFull
    ? visualDots
    : clampedUsed === 0
    ? 0
    : safeLimit <= visualDots
    ? clampedUsed
    : Math.max(
        1,
        Math.min(visualDots - 1, Math.round((clampedUsed / safeLimit) * visualDots))
      );

  const containerStyle = isFull
    ? "bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]"
    : isLastSlot
    ? "bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]"
    : "bg-white border-[#E8E0D5] text-[#1A1816]";

  const statusTag = isFull
    ? "Agenda cheia"
    : isLastSlot
    ? "Última vaga"
    : `${remaining} ${remaining === 1 ? "vaga livre" : "vagas livres"}`;

  return (
    <div
      className={`rounded-2xl border ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3"
      } flex flex-wrap items-center justify-between gap-2.5 ${containerStyle}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Flame
          className={`w-4 h-4 shrink-0 ${
            isFull
              ? "text-[#991B1B]"
              : isLastSlot
              ? "text-[#92400E]"
              : "text-[var(--brand)]"
          }`}
        />
        <span className="text-xs font-bold whitespace-nowrap">
          {customerFriendly ? `Agenda · ${dateLabel}` : `Vagas · ${dateLabel}`}
        </span>
        <span
          aria-label={`${clampedUsed} de ${safeLimit} vagas ocupadas`}
          className="inline-flex items-center gap-1"
        >
          {Array.from({ length: visualDots }).map((_, idx) => (
            <span
              key={idx}
              className={`w-2 h-2 rounded-full transition-colors duration-150 ${
                idx < filledDots
                  ? isFull
                    ? "bg-[#991B1B]"
                    : isLastSlot
                    ? "bg-[#92400E]"
                    : "bg-[var(--brand)]"
                  : "border border-current opacity-35"
              }`}
            />
          ))}
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs tabular-nums">
        {!customerFriendly && (
          <span className="font-bold whitespace-nowrap">
            {clampedUsed}/{safeLimit}
          </span>
        )}
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
            isFull
              ? "bg-[#991B1B] text-white"
              : isLastSlot
              ? "bg-[#92400E] text-white"
              : "bg-[#F3ECE2] text-[#5C554E]"
          }`}
        >
          {statusTag}
        </span>
      </div>
    </div>
  );
}
