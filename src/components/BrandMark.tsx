import React from "react";

interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  color?: string;
  showWordmark?: boolean;
  dark?: boolean;
}

export function BrandMark({
  size = "md",
  color = "#8E2A48",
  showWordmark = true,
  dark = false,
}: BrandMarkProps) {
  const iconDim = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  const textClass =
    size === "sm"
      ? "text-xl"
      : size === "lg"
      ? "text-3xl"
      : "text-2xl";

  const inkColor = dark ? "#FAF6F1" : "#24191C";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={dark ? "rgba(255,255,255,0.06)" : "#FAF6F1"}
          stroke={dark ? "rgba(255,255,255,0.14)" : "#E6DCD0"}
          strokeWidth="2.5"
        />
        <path
          d="M44.5 21.5C41.2 16.9 35.8 14.5 29.8 15C20.9 15.8 14.5 23.4 15 32.3C15.5 41.4 22.8 48.5 31.8 48.5C37.6 48.5 42.6 45.6 45.5 41.1"
          stroke={color}
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M31.5 39.2C36.5 39.2 40.5 35.4 40.5 30.8C40.5 26.8 37.3 23.8 33.4 23.8C30 23.8 27.4 26.2 27.4 29.4C27.4 32 29.4 34 31.8 34C33.8 34 35.3 32.6 35.3 30.9C35.3 29.6 34.3 28.6 33 28.6"
          stroke={inkColor}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="47.5" cy="46.5" r="2.6" fill={color} />
      </svg>
      {showWordmark && (
        <span
          className={`font-serif font-semibold tracking-tight leading-none ${textClass}`}
          style={{ color: inkColor }}
        >
          confeita<span style={{ color }}>.</span>
        </span>
      )}
    </span>
  );
}
