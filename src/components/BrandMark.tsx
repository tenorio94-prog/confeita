export function BrandMark({
  size = 28,
}: {
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {/* Cúpula de boleira / cloche artesanal sobre pedestal de louça */}
      <path
        d="M16 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM6 21a10 10 0 0 1 20 0H6Z"
        fill="var(--brand)"
      />
      <rect x="4" y="22.5" width="24" height="2.6" rx="1.3" fill="var(--brand)" />
      <rect x="11" y="26.2" width="10" height="2" rx="1" fill="var(--brand)" />
    </svg>
  );
}

export function ConfeitaLogo({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "lg" ? 30 : size === "sm" ? 22 : 26;
  const textClass =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
      ? "text-lg"
      : "text-[22px]";

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <BrandMark size={iconSize} />
      <span
        className={`font-display font-bold tracking-[-0.03em] leading-none text-[var(--ink)] ${textClass}`}
      >
        confeita
      </span>
    </span>
  );
}
