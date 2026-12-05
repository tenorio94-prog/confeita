"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  name?: string;
  options: CustomSelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function CustomSelect({
  name,
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  placeholder = "Selecione...",
  disabled = false,
  ariaLabel,
}: CustomSelectProps) {
  const [internalValue, setInternalValue] = useState(
    controlledValue ?? defaultValue ?? options[0]?.value ?? ""
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const currentValue =
    controlledValue !== undefined ? controlledValue : internalValue;
  const selectedOption = options.find((o) => o.value === currentValue);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  function selectOption(val: string) {
    if (controlledValue === undefined) {
      setInternalValue(val);
    }
    onChange?.(val);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {name && <input type="hidden" name={name} value={currentValue} />}
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => !disabled && setOpen((v) => !v)}
        className="input-field w-full min-h-[44px] pl-3.5 pr-10 py-2 rounded-xl text-left text-xs sm:text-sm font-medium flex items-center justify-between cursor-pointer relative"
      >
        <span className="truncate block">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="popover-enter absolute z-[70] left-0 right-0 mt-1.5 max-h-60 overflow-y-auto overscroll-contain rounded-2xl modal-surface bg-white p-1.5 space-y-0.5"
        >
          {options.map((opt) => {
            const isSel = opt.value === currentValue;
            return (
              <li key={opt.value} role="option" aria-selected={isSel}>
                <button
                  type="button"
                  onClick={() => selectOption(opt.value)}
                  className={`w-full text-left px-3 min-h-[40px] py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isSel
                      ? "bg-[var(--brand-soft)] text-[var(--ink)] font-bold"
                      : "text-[var(--ink-soft)] hover:bg-[var(--surface-subtle)] font-medium"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSel && (
                    <Check className="w-4 h-4 text-[var(--brand)] shrink-0 icon-pop" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
