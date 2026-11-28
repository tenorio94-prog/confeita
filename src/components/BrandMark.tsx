export function BrandMark({
  size = 32,
  variant = "filled",
}: {
  size?: number;
  variant?: "filled" | "minimal";
}) {
  if (variant === "minimal") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M44.5 21.5C41.2 17.5 36.4 15 31 15C21.6 15 14 22.6 14 32C14 41.4 21.6 49 31 49C36.6 49 41.5 46.3 44.7 42.1"
          stroke="currentColor"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M35.5 25.5C33.2 24.4 30.2 25.1 28.8 27.3C27.5 29.4 28.1 32.3 30.2 33.7C32.4 35.1 35.6 34.4 36.8 32C37.6 30.4 37.1 28.4 35.5 27.6C34.2 27 32.6 27.5 32.1 28.8C31.7 29.8 32.3 30.9 33.3 31.2"
          stroke="currentColor"
          strokeWidth="2.9"
          strokeLinecap="round"
        />
        <circle cx="46.5" cy="32" r="3.2" fill="currentColor" opacity="0.65" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="var(--brand)" />
      <path
        d="M44.5 21.5C41.2 17.5 36.4 15 31 15C21.6 15 14 22.6 14 32C14 41.4 21.6 49 31 49C36.6 49 41.5 46.3 44.7 42.1"
        stroke="#FAF6F1"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M35.5 25.5C33.2 24.4 30.2 25.1 28.8 27.3C27.5 29.4 28.1 32.3 30.2 33.7C32.4 35.1 35.6 34.4 36.8 32C37.6 30.4 37.1 28.4 35.5 27.6C34.2 27 32.6 27.5 32.1 28.8C31.7 29.8 32.3 30.9 33.3 31.2"
        stroke="#FAF6F1"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="46.5" cy="32" r="3" fill="#F3D6DE" />
    </svg>
  );
}

export function ConfeitaLogo({
  size = "md",
}: {
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "lg" ? 38 : size === "sm" ? 28 : 34;
  const textClass =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
      ? "text-lg"
      : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <BrandMark size={iconSize} />
      <span
        className={`font-display font-semibold tracking-[-0.03em] leading-none text-[var(--ink)] ${textClass}`}
      >
        confeita
        <span style={{ color: "var(--brand)" }}>.</span>
      </span>
    </span>
  );
}
