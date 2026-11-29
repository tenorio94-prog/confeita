"use client";

import { useEffect, useRef, useState } from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "confeita:pwa-install-dismissed:v1";

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function isIosSafariDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isTouchMac =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return /iPad|iPhone|iPod/.test(ua) || isTouchMac;
}

export function InstallAppBanner() {
  const [mode, setMode] = useState<"hidden" | "android" | "ios">("hidden");
  const [iosModalOpen, setIosModalOpen] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;
    const isDismissed = () => {
      try {
        return window.localStorage.getItem(DISMISS_KEY) === "1";
      } catch {
        return false;
      }
    };

    if (isStandaloneMode() || isDismissed()) {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      if (cancelled || isStandaloneMode() || isDismissed()) return;
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setMode("android");
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      if (!cancelled) {
        setMode("hidden");
        setIosModalOpen(false);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Schedule iOS check asynchronously so SSR/hydration stays clean and ESLint
    // react-hooks/set-state-in-effect is never triggered.
    if (isIosSafariDevice()) {
      queueMicrotask(() => {
        if (
          !cancelled &&
          !deferredPromptRef.current &&
          !isStandaloneMode() &&
          !isDismissed()
        ) {
          setMode("ios");
        }
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  function handleDismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors in private browsing
    }
    setMode("hidden");
    setIosModalOpen(false);
  }

  async function handleAndroidInstall() {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    deferredPromptRef.current = null;
    if (outcome === "accepted") {
      setMode("hidden");
    }
  }

  if (mode === "hidden") return null;

  return (
    <>
      <aside
        aria-label="Instalar aplicativo Confeita"
        className="md:hidden mb-4 rounded-2xl bg-[var(--surface)] border border-[var(--border-warm)] px-3.5 py-3 shadow-xs"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center shrink-0 mt-0.5">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[var(--ink)] leading-snug">
                Adicionar Confeita à tela inicial
              </p>
              <p className="text-[11px] text-[var(--ink-soft)] mt-0.5 leading-snug">
                Abra em tela cheia direto da cozinha, como aplicativo.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dispensar aviso de instalação"
            className="tap-44 -mr-1.5 -mt-1.5 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-muted)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          {mode === "android" ? (
            <button
              type="button"
              onClick={handleAndroidInstall}
              className="btn-brand w-full min-h-[44px] px-4 rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Instalar aplicativo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIosModalOpen(true)}
              className="btn-brand w-full min-h-[44px] px-4 rounded-[10px] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share className="w-3.5 h-3.5" />
              <span>Como adicionar no iPhone</span>
            </button>
          )}
        </div>
      </aside>

      {iosModalOpen && (
        <BottomSheetModal
          title="Adicionar Confeita no iPhone"
          subtitle="Leva 5 segundos no Safari para abrir em tela cheia."
          onClose={() => setIosModalOpen(false)}
          maxWidth="md"
          footer={
            <button
              type="button"
              onClick={() => setIosModalOpen(false)}
              className="btn-brand w-full min-h-[44px] rounded-[10px] text-xs font-bold cursor-pointer"
            >
              Entendi
            </button>
          }
        >
          <ol className="space-y-3 text-sm text-[var(--ink)]">
            <li className="flex items-start gap-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5">
              <span className="w-7 h-7 rounded-full bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                1
              </span>
              <div className="min-w-0">
                <p className="font-bold flex items-center gap-1.5">
                  <span>Toque no ícone Compartilhar abaixo</span>
                  <Share className="w-4 h-4 text-[var(--brand)] shrink-0" />
                </p>
                <p className="text-xs text-[var(--ink-soft)] mt-0.5">
                  Fica na barra inferior do Safari (quadrado com seta para cima).
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-warm)] p-3.5">
              <span className="w-7 h-7 rounded-full bg-[var(--brand)] text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                2
              </span>
              <div className="min-w-0">
                <p className="font-bold flex items-center gap-1.5">
                  <span>Toque em &ldquo;Adicionar à Tela de Início&rdquo;</span>
                  <PlusSquare className="w-4 h-4 text-[var(--brand)] shrink-0" />
                </p>
                <p className="text-xs text-[var(--ink-soft)] mt-0.5">
                  Depois confirme em <strong>Adicionar</strong> no canto superior direito.
                </p>
              </div>
            </li>
          </ol>
        </BottomSheetModal>
      )}
    </>
  );
}
