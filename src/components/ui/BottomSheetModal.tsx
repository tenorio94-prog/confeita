"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEventHandler,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

interface BottomSheetModalProps {
  title: string;
  subtitle?: string;
  headerExtra?: ReactNode;
  closeHref?: string;
  onClose: () => void;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl";
  portal?: boolean;
  footer?: ReactNode;
  children: ReactNode;
  formProps?: {
    id?: string;
    action?: string;
    method?: "POST";
    onSubmit?: FormEventHandler<HTMLFormElement>;
    hiddenInputs?: Record<string, string>;
  };
}

const WIDTH_CLASS = {
  sm: "md:max-w-sm",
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
  portal = false,
  footer,
  children,
  formProps,
}: BottomSheetModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const router = useRouter();
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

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
    <div
      style={{ backgroundColor: "#FFFFFF" }}
      className="sticky top-0 z-10 bg-white border-b border-[var(--border-warm)] px-5 py-4 sm:px-6 flex items-start justify-between gap-3 shrink-0 rounded-t-3xl"
    >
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
        className="btn-ghost btn-icon w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
        aria-label="Fechar"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  const bodyAndFooter = (
    <>
      <div
        style={{ backgroundColor: "#FFFFFF" }}
        className={`flex-1 overflow-y-auto overscroll-contain px-5 pt-4 sm:px-6 space-y-4 bg-white ${
          footer
            ? "pb-6"
            : "pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] md:pb-6"
        }`}
      >
        {children}
      </div>
      {footer && (
        <div
          style={{ backgroundColor: "#FFFFFF" }}
          className="sticky bottom-0 z-10 bg-white border-t border-[var(--border-warm)] shadow-[0_-8px_20px_-12px_rgba(26,24,22,0.16)] px-5 pt-3.5 safe-pb-sheet sm:px-6 shrink-0 md:rounded-b-3xl"
          aria-busy={submitting || undefined}
        >
          {footer}
        </div>
      )}
    </>
  );

  const panelClass = `relative z-10 ${closing ? "sheet-exit" : "sheet-enter"} modal-surface bg-white w-full ${WIDTH_CLASS[maxWidth]} rounded-t-3xl md:rounded-3xl max-h-[92dvh] md:max-h-[88vh] flex flex-col overflow-hidden`;

  const modalTree = (
    <div
      className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4 overscroll-contain overflow-hidden isolate"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`fixed inset-0 modal-backdrop ${closing ? "modal-backdrop-exit" : "modal-backdrop-enter"}`}
      />
      {formProps ? (
        <form
          id={formProps.id}
          method={formProps.onSubmit ? undefined : formProps.method ?? "POST"}
          action={formProps.action}
          onSubmit={(e) => {
            if (formProps.onSubmit) {
              formProps.onSubmit(e);
            } else {
              setSubmitting(true);
            }
          }}
          style={{ backgroundColor: "#FFFFFF" }}
          className={panelClass}
        >
          {formProps.hiddenInputs &&
            Object.entries(formProps.hiddenInputs).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <div style={{ backgroundColor: "#FFFFFF" }} className="md:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
            <div className="w-10 h-1 rounded-full bg-[var(--border-warm)]" />
          </div>
          {headerContent}
          {bodyAndFooter}
        </form>
      ) : (
        <div style={{ backgroundColor: "#FFFFFF" }} className={panelClass}>
          <div style={{ backgroundColor: "#FFFFFF" }} className="md:hidden pt-2.5 pb-0.5 flex justify-center shrink-0">
            <div className="w-10 h-1 rounded-full bg-[var(--border-warm)]" />
          </div>
          {headerContent}
          {bodyAndFooter}
        </div>
      )}
    </div>
  );

  return portal && typeof document !== "undefined"
    ? createPortal(modalTree, document.body)
    : modalTree;
}
