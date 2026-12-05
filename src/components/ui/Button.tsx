import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "tonal"
  | "ink"
  | "zap"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "btn-brand",
  secondary: "btn-secondary-warm",
  ghost: "btn-ghost",
  tonal: "btn-tonal",
  ink: "btn-ink",
  zap: "btn-zap",
  danger: "btn-danger-ghost",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 min-h-[36px] text-xs",
  md: "px-4 min-h-[44px] text-xs",
  lg: "px-6 min-h-[48px] text-sm",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return `${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} rounded-xl font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${className}`.trim();
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** Botão padrão do Confeita com acabamento tátil e raio único `rounded-xl`. */
export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...rest}
    />
  );
}
