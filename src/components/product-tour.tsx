"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import {
  ONBOARDING_DESKTOP_KEY,
  ONBOARDING_DONE_EVENT,
  ONBOARDING_MOBILE_DONE_EVENT,
  ONBOARDING_MOBILE_KEY,
} from "@/lib/onboarding";

export const TOUR_KEY = "odontofarma:tour:v1";
export const TOUR_EVENT = "odontofarma:tour";
export const TOUR_MENU_EVENT = "odontofarma:tour-menu";

type PassoTour = {
  titulo: string;
  descricao: string;
  desktop: string;
  mobile: string;
  abrirMenuMovel?: boolean;
};

const PASSOS: PassoTour[] = [
  {
    titulo: "Menu de navegação",
    descricao:
      "Todas as áreas do app ficam neste menu: Dashboard, Calculadora, Catálogo, Receitas, Histórico, Estudo e TCC.",
    desktop: "nav-menu",
    mobile: "tour-menu",
  },
  {
    titulo: "Calculadora",
    descricao:
      "Calcule doses e volumes por peso. O app mostra o limite máximo e bloqueia doses acima do permitido.",
    desktop: "nav-calculadora",
    mobile: "nav-calculadora",
    abrirMenuMovel: true,
  },
  {
    titulo: "Receitas",
    descricao:
      "Monte receitas simples, magistral, de controle especial ou odontológica e gere o PDF com os dados da sua clínica.",
    desktop: "nav-receitas",
    mobile: "nav-receitas",
    abrirMenuMovel: true,
  },
  {
    titulo: "TCC",
    descricao:
      "Conheça o projeto, leia o trabalho e veja os documentos e as miniaturas das páginas.",
    desktop: "nav-tcc",
    mobile: "nav-tcc",
    abrirMenuMovel: true,
  },
  {
    titulo: "Rever tutorial",
    descricao:
      "Toque aqui quando quiser ver este tour de novo. Logo abaixo fica o botão de tema claro ou escuro.",
    desktop: "rever-tutorial",
    mobile: "rever-tutorial",
    abrirMenuMovel: true,
  },
];

type Retangulo = { top: number; left: number; width: number; height: number };

function mesmoRetangulo(a: Retangulo | null, b: Retangulo) {
  if (!a) return false;
  return (
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

function ehMovel() {
  return window.matchMedia("(max-width: 1023px)").matches;
}

function onboardingConcluido() {
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  try {
    return Boolean(
      window.localStorage.getItem(mobile ? ONBOARDING_MOBILE_KEY : ONBOARDING_DESKTOP_KEY)
    );
  } catch {
    return true;
  }
}

function outroModalAberto() {
  return Boolean(
    document.querySelector(
      '[data-slot="dialog-content"], [data-slot="sheet-content"], [aria-labelledby="consent-titulo"], [aria-label="Onboarding OdontoFarma"]'
    )
  );
}

export function abrirTour() {
  window.dispatchEvent(new Event(TOUR_EVENT));
}

export function ProductTour() {
  const [ativo, setAtivo] = useState(false);
  const [indice, setIndice] = useState(0);
  const [movel, setMovel] = useState(false);
  const [alvo, setAlvo] = useState<Retangulo | null>(null);
  const proximoRef = useRef<HTMLButtonElement>(null);
  const maskId = useId().replace(/:/g, "");

  const encerrar = useCallback(() => {
    try {
      window.localStorage.setItem(TOUR_KEY, "done");
    } catch {
      // armazenamento indisponível: segue sem persistir
    }
    setAtivo(false);
    setAlvo(null);
    window.dispatchEvent(new CustomEvent(TOUR_MENU_EVENT, { detail: { open: false } }));
  }, []);

  // Abre o tour quando o onboarding termina, ou pelo botão "Rever tutorial".
  useEffect(() => {
    const iniciar = () => {
      setMovel(ehMovel());
      setIndice(0);
      setAtivo(true);
    };
    window.addEventListener(TOUR_EVENT, iniciar);
    window.addEventListener(ONBOARDING_DONE_EVENT, iniciar);
    window.addEventListener(ONBOARDING_MOBILE_DONE_EVENT, iniciar);
    return () => {
      window.removeEventListener(TOUR_EVENT, iniciar);
      window.removeEventListener(ONBOARDING_DONE_EVENT, iniciar);
      window.removeEventListener(ONBOARDING_MOBILE_DONE_EVENT, iniciar);
    };
  }, []);

  // Novo usuário: abre sozinho na primeira vez, depois do onboarding e do aceite.
  useEffect(() => {
    if (ativo) return;
    let tentativas = 0;
    const id = window.setInterval(() => {
      tentativas += 1;
      try {
        if (window.localStorage.getItem(TOUR_KEY)) {
          window.clearInterval(id);
          return;
        }
      } catch {
        // sem acesso ao localStorage: não abre automaticamente
        window.clearInterval(id);
        return;
      }
      if (!onboardingConcluido() || outroModalAberto()) {
        if (tentativas > 120) window.clearInterval(id);
        return;
      }
      window.clearInterval(id);
      setMovel(ehMovel());
      setIndice(0);
      setAtivo(true);
    }, 500);
    return () => window.clearInterval(id);
  }, [ativo]);

  const avancar = useCallback(() => {
    if (indice >= PASSOS.length - 1) {
      encerrar();
      return;
    }
    setIndice(indice + 1);
  }, [indice, encerrar]);

  const voltar = useCallback(() => {
    setIndice((i) => Math.max(0, i - 1));
  }, []);

  // Fecha o menu lateral do celular ao sair do tour.
  useEffect(() => {
    if (!ativo) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [ativo]);

  useEffect(() => {
    if (!ativo) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        evento.preventDefault();
        encerrar();
      } else if (evento.key === "ArrowRight") {
        evento.preventDefault();
        avancar();
      } else if (evento.key === "ArrowLeft") {
        evento.preventDefault();
        voltar();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [ativo, avancar, voltar, encerrar]);

  // No celular, abre o menu lateral para destacar cada item.
  useEffect(() => {
    if (!ativo || !movel) return;
    const passo = PASSOS[indice];
    window.dispatchEvent(
      new CustomEvent(TOUR_MENU_EVENT, { detail: { open: Boolean(passo.abrirMenuMovel) } })
    );
  }, [ativo, indice, movel]);

  // Mede o elemento destacado, inclusive durante a animação do menu.
  useEffect(() => {
    if (!ativo) return;
    const passo = PASSOS[indice];
    const seletor = `[data-tour="${movel ? passo.mobile : passo.desktop}"]`;
    let raf = 0;
    const inicio = performance.now();

    const medir = () => {
      const candidatos = Array.from(document.querySelectorAll<HTMLElement>(seletor));
      const el = candidatos.find((node) => {
        const r = node.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      if (el) {
        const r = el.getBoundingClientRect();
        const novo = { top: r.top, left: r.left, width: r.width, height: r.height };
        setAlvo((prev) => (mesmoRetangulo(prev, novo) ? prev : novo));
      }
      if (performance.now() - inicio < 1100) raf = requestAnimationFrame(medir);
    };

    medir();
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
    };
  }, [ativo, indice, movel]);

  useEffect(() => {
    if (!ativo) return;
    proximoRef.current?.focus({ preventScroll: true });
  }, [ativo, indice]);

  if (!ativo) return null;

  const passo = PASSOS[indice];
  const ultimo = indice === PASSOS.length - 1;
  const hole = alvo
    ? {
        top: alvo.top - 6,
        left: alvo.left - 6,
        width: alvo.width + 12,
        height: alvo.height + 12,
      }
    : null;

  let posicaoMovel: "top" | "bottom" = "bottom";
  let estiloTooltip: React.CSSProperties | undefined;
  if (!movel && hole) {
    const largura = 320;
    const margem = 12;
    const altura = 250;
    const left = Math.max(
      margem,
      Math.min(hole.left + hole.width + 16, window.innerWidth - largura - margem)
    );
    const top = Math.max(
      margem,
      Math.min(hole.top, window.innerHeight - altura - margem)
    );
    estiloTooltip = { left, top, width: largura };
  } else if (movel && hole) {
    const centro = hole.top + hole.height / 2;
    posicaoMovel = centro < window.innerHeight / 2 ? "bottom" : "top";
  }

  return (
    <div
      className="fixed inset-0 z-[130]"
      role="dialog"
      aria-modal="true"
      aria-label="Tour pelo OdontoFarma"
    >
      <div className="absolute inset-0" />

      {hole ? (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="100%"
              height="100%"
            >
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect
                x={hole.left}
                y={hole.top}
                width={hole.width}
                height={hole.height}
                rx="14"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.74)"
            mask={`url(#${maskId})`}
          />
        </svg>
      ) : (
        <div className="absolute inset-0 bg-black/70" />
      )}

      {hole ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-[14px] ring-2 ring-primary transition-all duration-200"
          style={{
            top: hole.top,
            left: hole.left,
            width: hole.width,
            height: hole.height,
          }}
        />
      ) : null}

      <div
        className={cn(
          "absolute flex max-h-[calc(100dvh-1.5rem)] w-[min(20rem,calc(100vw-1.5rem))] flex-col gap-3 overflow-y-auto rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl",
          movel &&
            (posicaoMovel === "bottom"
              ? "bottom-3 left-1/2 -translate-x-1/2"
              : "top-3 left-1/2 -translate-x-1/2")
        )}
        style={estiloTooltip}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            {indice + 1}/{PASSOS.length}
          </span>
          <button
            type="button"
            onClick={encerrar}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Pular
          </button>
        </div>

        <div>
          <h2 className="text-base font-semibold tracking-tight">{passo.titulo}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {passo.descricao}
          </p>
        </div>

        <div className="flex gap-1" aria-hidden="true">
          {PASSOS.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                i <= indice ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={voltar}
            disabled={indice === 0}
          >
            <ArrowLeft data-icon="inline-start" />
            Anterior
          </Button>
          <Button ref={proximoRef} size="sm" onClick={avancar}>
            {ultimo ? (
              <>
                Concluir
                <Check data-icon="inline-end" />
              </>
            ) : (
              <>
                Próximo
                <ArrowRight data-icon="inline-end" />
              </>
            )}
          </Button>
        </div>

        <span className="sr-only" aria-live="polite">
          {`Passo ${indice + 1} de ${PASSOS.length}: ${passo.titulo}`}
        </span>
      </div>
    </div>
  );
}
