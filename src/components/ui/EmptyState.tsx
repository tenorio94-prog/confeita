import type { ReactNode } from "react";

interface EmptyStateProps {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

/** Estado vazio padrão das seções do painel da confeiteira. */
export function EmptyState({
  eyebrow,
  title,
  description,
  actions,
}: EmptyStateProps) {
  return (
    <div className="surface-card rounded-2xl py-10 px-6 text-center space-y-3">
      <p className="editorial-index">{eyebrow}</p>
      <p className="font-display text-xl font-bold text-[var(--ink)]">
        {title}
      </p>
      <p className="text-xs sm:text-sm text-[var(--ink-soft)] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {actions && (
        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
