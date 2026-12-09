"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Share, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "saci.pwa.install-dismissed-at";
const DISMISS_DAYS = 14;

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    return Date.now() - at < DISMISS_DAYS * 86400000;
  } catch {
    return false;
  }
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos() {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

/**
 * Registra o service worker, mostra o convite de instalação (Android/desktop e
 * instruções no iPhone) e um aviso quando a conexão cai.
 */
export function PwaManager() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => undefined);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      if (!recentlyDismissed()) setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setDeferred(null);
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    const timer = window.setTimeout(() => {
      setOffline(!navigator.onLine);
      if (isIos() && !isStandalone() && !recentlyDismissed()) setShowIosHint(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignora */
    }
    setDeferred(null);
    setShowIosHint(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice.catch(() => undefined);
    setDeferred(null);
  };

  const showInstall = Boolean(deferred) || showIosHint;

  return (
    <>
      {offline && (
        <div
          role="status"
          className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-amber-500 px-4 pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5 text-xs font-semibold text-white shadow"
        >
          <WifiOff className="h-3.5 w-3.5" />
          Sem conexão. As alterações só serão salvas quando a internet voltar.
        </div>
      )}

      {showInstall && (
        <div
          role="dialog"
          aria-label="Instalar o SACI"
          className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl lg:right-6 lg:bottom-6 lg:left-auto lg:mx-0"
        >
          <Image
            src="/icons/icon-192.png"
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-xl"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-800">Instalar o SACI</p>
            {deferred ? (
              <>
                <p className="mt-0.5 text-xs text-slate-500">
                  Acesse direto da tela inicial, em tela cheia, como um aplicativo.
                </p>
                <button
                  type="button"
                  onClick={install}
                  className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#1867D2] px-4 text-xs font-semibold text-white hover:bg-[#1257b5]"
                >
                  <Download className="h-4 w-4" />
                  Instalar aplicativo
                </button>
              </>
            ) : (
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                No Safari, toque em{" "}
                <Share className="inline h-3.5 w-3.5 align-[-2px] text-[#1867D2]" />{" "}
                <strong>Compartilhar</strong> e depois em{" "}
                <strong>Adicionar à Tela de Início</strong>.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Agora não"
            className="-mt-1 -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
