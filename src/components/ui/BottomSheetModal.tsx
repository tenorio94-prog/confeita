"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

interface BottomSheetModalProps {
  title: string;
  subtitle?: string;
  headerExtra?: ReactNode;
  closeHref?: string;
  onClose: () => void;
  maxWidth?: "md" | "lg" | "xl" | "2xl";
  footer?: ReactNode;
  children: ReactNode;
  formProps?: {
    action: string;
    method?: "POST";
    hiddenInputs?: Record<string, string>;
  };
}

const WIDTH_CLASS = {
  md: "md:max-w-md",
  lg: "md:max-w-lg",
  xl: "md:max-w-xl",
  "2xl": "md:max-w-2xl",
};

export function BottomSheetModal({
  title,
  subtitle,
  headerExtra,
  closeHref,
  onClose,
  maxWidth = "lg",
  footer,
  children,
  formProps,
}: BottomSheetModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const router = useRouter();
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        onCloseRef.current();
        if (closeHref) router.push(closeHref);
      },
      reduce ? 0 : 130
    );
  }, [closeHref, router]);

  // Lock background scroll on both <html> and <body> and support Escape key
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyHeight = document.body.style.height;
    const prevHtmlHeight = document.documentElement.style.height;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.height = "100dvh";
    document.documentElement.style.height = "100dvh";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.height = prevBodyHeight;
      document.documentElement.style.height = prevHtmlHeight;
      window.removeEventListener("keydown", handleKey);
    };
  }, [requestClose]);

  const headerContent = (
    <div className="sticky top-0 z-10 bg-[#FEFCF9] bg-[var(--surface)] border-b border-[var(--border-warm)] px-5 py-4 sm:px-6 flex items-start justify-between gap-3 shrink-0 rounded-t-3xl">
      <div className="min-w-0 flex-1">
        {headerExtra && <div className="mb-1.5">{headerExtra}</div>}
        <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug text-[var(--ink)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5 tabular-nums">
            {subtitle}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={requestClose}
        className="btn-ghost w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
        aria-label="Fechar"
      >
        <X className="w-4 h-4" />
      </button>    </div>
  );

  const bodyAndFooter = (
    <>
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 space-y-4 bg-[#FEFCF9] bg-[var(--surface)]">
        {children}
      </div>
      {footer && (
        <div
          className="sticky bottom-0 z-10 bg-[#FEFCF9] bg-[var(--surface)] border-t border-[var(--border-warm)] px-5 py-3.5 sm:px-6 shrink-0 md:rounded-b-3xl"
          aria-busy={submitting || undefined}
        >
          {footer}
        </div>
      )}
    </>
  );

  const panelClass = `${closing ? "sheet-exit" : "sheet-enter"} modal-surface bg-[#FEFCF9] w-full ${WIDTH_CLASS[maxWidth]} rounded-t-3xl md:rounded-3xl max-h-[92dvh] md:max-h-[88vh] flex flex-col overflow-hidden`;

  return (
    <div
      className={`fixed inset-0 z-[60] modal-backdrop ${closing ? "modal-backdrop-exit" : "modal-backdrop-enter"} flex items-end md:items-center justify-center p-0 md:p-4 overscroll-contain overflow-hidden`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {formProps ? (
        <form
          method={formProps.method ?? "POST"}
          action={formProps.action}
          onSubmit={() => setSubmitting(true)}
          className={panelClass}
        >
          {formProps.hiddenInputs &&
            Object.entries(formProps.hiddenInputs).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <div className="md:hidden mx-auto mt-2.5 mb-0.5 w-10 h-1 rounded-full bg-[var(--border-warm)] shrink-0" />
          {headerContent}
          {bodyAndFooter}
        </form>
      ) : (
        <div className={panelClass}>
          <div className="md:hidden mx-auto mt-2.5 mb-0.5 w-10 h-1 rounded-full bg-[var(--border-warm)] shrink-0" />
          {headerContent}
          {bodyAndFooter}
        </div>
      )}
    </div>
  );
}
