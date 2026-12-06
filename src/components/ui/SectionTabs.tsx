interface SectionTabOption<T extends string> {
  id: T;
  label: string;
}

interface SectionTabsProps<T extends string> {
  ariaLabel: string;
  value: T;
  onChange: (next: T) => void;
  options: [SectionTabOption<T>, SectionTabOption<T>];
  className?: string;
}

/** Switcher segmentado de duas sub-abas para seções do painel. */
export function SectionTabs<T extends string>({
  ariaLabel,
  value,
  onChange,
  options,
  className = "",
}: SectionTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-grid grid-cols-2 w-full sm:w-auto min-w-[300px] p-1 rounded-xl surface-subtle ${className}`.trim()}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`px-4 min-h-[44px] sm:min-h-[40px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              active
                ? "bg-white text-[var(--ink)] shadow-xs"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
