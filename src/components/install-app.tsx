"use client";

import { useEffect, useState } from "react";
import { Download, Share } from "lucide-react";
import { toast } from "sonner";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppButton({ compact = false }: { compact?: boolean }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1));
    setIsStandalone(
      window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setPromptEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (isStandalone) return null;

  const canPrompt = !!promptEvent;
  const showIOSHint = isIOS && !canPrompt;
  // On desktop/Android without an install prompt, still allow the click to show help.
  const showGenericHelp = !canPrompt && !showIOSHint;

  async function handleClick() {
    if (promptEvent) {
      await promptEvent.prompt();
      await promptEvent.userChoice.catch(() => null);
      setPromptEvent(null);
      return;
    }
    if (showIOSHint) {
      toast.info("No iPhone/iPad: toque em Compartilhar e depois em “Adicionar à Tela de Início”.", {
        duration: 6000,
      });
      return;
    }
    if (showGenericHelp) {
      toast.info(
        "No computador (Chrome/Edge): clique no ícone de instalar na barra de endereço. No Android: menu ⋮ → “Instalar aplicativo”.",
        { duration: 6000 }
      );
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={
        compact
          ? "flex h-8 w-full items-center justify-start gap-2 rounded-md border border-border bg-background px-2.5 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
          : "flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
      }
    >
      {isIOS && !canPrompt ? <Share className="size-4" /> : <Download className="size-4" />}
      Baixar aplicativo
    </button>
  );
}
