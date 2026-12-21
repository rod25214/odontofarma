"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  FileText,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { cn } from "cn";
import { ONBOARDING_DESKTOP_KEY, ONBOARDING_DONE_EVENT } from "@/lib/onboarding";

const STORAGE_KEY = ONBOARDING_DESKTOP_KEY;
export const ONBOARDING_EVENT = "odontofarma:onboarding";

export function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 767px)").matches;
}

interface PassoOnboarding {
  titulo: string;
  descricao: string;
  icone: typeof Calculator;
  destaques: string[];
  dica?: string;
}

const passos: PassoOnboarding[] = [
  {
    titulo: "Bem-vindo ao OdontoFarma",
    descricao:
      "Cálculo farmacológico odontopediátrico com limites de dose e receitas personalizadas. Veja em 1 minuto como aproveitar tudo.",
    icone: Stethoscope,
    destaques: [
      "Funciona direto no navegador, sem instalar nada.",
      "Cálculos ficam salvos neste dispositivo.",
      "Opcional: entre com sua conta para sincronizar na nuvem.",
    ],
  },
  {
    titulo: "Calculadora com limite de dose",
    descricao:
      "Duas calculadoras em uma: medicamentos e anestésicos locais. Informe peso, dose e apresentação para ver mg, mL e tubetes.",
    icone: Calculator,
    destaques: [
      "Dose máxima calculada por peso e por limite absoluto.",
      "Doses acima do permitido são bloqueadas com o motivo na tela.",
      "No anestésico, o limite é por procedimento: mg, mL e tubetes de 1,8 mL.",
    ],
    dica: "Comece por aqui: informe peso e medicamento e clique em Calcular e salvar.",
  },
  {
    titulo: "Receitas com a sua clínica",
    descricao:
      "Monte receitas simples, magistral, de controle especial ou odontológica com um ou vários medicamentos.",
    icone: FileText,
    destaques: [
      "Escolha o modelo e revise os medicamentos antes de imprimir.",
      "O PDF sai com cabeçalho, logo, endereço e assinatura.",
      "Preencha o Perfil profissional uma vez e reuse em todas as receitas.",
    ],
  },
  {
    titulo: "Histórico e segurança",
    descricao:
      "Releia o histórico de cálculos e consulte orientações de segurança antes de prescrever.",
    icone: ShieldCheck,
    destaques: [
      "Cada cálculo salvo aparece no histórico e no painel.",
      "Confira o perfil antes de emitir: nome, CRO, UF e clínica.",
    ],
  },
];

export function Onboarding() {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [indice, setIndice] = useState(0);

  const concluir = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "done");
    } catch {
      // armazenamento indisponível: segue sem persistir
    }
    setAberto(false);
    window.dispatchEvent(new Event(ONBOARDING_DONE_EVENT));
  }, []);

  useEffect(() => {
    // Mobile uses the new questionnaire onboarding, so this dialog only
    // auto-opens outside the mobile viewport (desktop).
    if (isMobileViewport()) return;
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        const timer = window.setTimeout(() => setAberto(true), 500);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // sem acesso ao localStorage: não abre automaticamente
    }
  }, []);

  useEffect(() => {
    const abrir = () => {
      if (isMobileViewport()) return;
      setIndice(0);
      setAberto(true);
    };
    window.addEventListener(ONBOARDING_EVENT, abrir);
    return () => window.removeEventListener(ONBOARDING_EVENT, abrir);
  }, []);

  const passo = passos[indice];
  const Icone = passo.icone;
  const ultimo = indice === passos.length - 1;
  const progresso = ((indice + 1) / passos.length) * 100;

  function avancar() {
    if (ultimo) {
      concluir();
      router.push("/calculadora");
      return;
    }
    setIndice((i) => i + 1);
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(open) => {
        setAberto(open);
        if (!open) concluir();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-lg" showCloseButton={false}>
        <div className="relative overflow-hidden rounded-t-xl border-b border-border/60 bg-gradient-to-br from-primary/25 via-primary/10 to-transparent px-6 pt-6 pb-5">
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <Icone className="size-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-primary">
                Passo {indice + 1} de {passos.length}
              </p>
              <DialogTitle className="text-lg font-semibold tracking-tight">
                {passo.titulo}
              </DialogTitle>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 px-6 py-5">
          <DialogDescription className="text-sm leading-relaxed">
            {passo.descricao}
          </DialogDescription>

          <ul className="flex flex-col gap-3">
            {passo.destaques.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="size-3" />
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>

          {passo.dica && (
            <p className="flex gap-2 rounded-xl border border-primary/25 bg-primary/10 p-3 text-xs leading-relaxed text-foreground">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
              {passo.dica}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-border/60 px-6 py-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {passos.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  i <= indice ? "bg-primary" : "bg-muted"
                )}
              />
            ))}
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={concluir}
              className="text-muted-foreground hover:text-foreground"
            >
              Pular tour
            </Button>

            <div className="flex gap-2">
              {indice > 0 && (
                <Button variant="outline" onClick={() => setIndice((i) => i - 1)}>
                  <ArrowLeft data-icon="inline-start" />
                  Voltar
                </Button>
              )}
              <Button autoFocus onClick={avancar} className="flex-1 sm:flex-none">
                {ultimo ? (
                  <>
                    <Calculator data-icon="inline-start" />
                    Começar agora
                  </>
                ) : (
                  <>
                    Próximo
                    <ArrowRight data-icon="inline-end" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {`Etapa ${indice + 1} de ${passos.length}: ${passo.titulo}`}
        </span>
        <span className="sr-only">{progresso}% concluído</span>
      </DialogContent>
    </Dialog>
  );
}

export function abrirOnboarding() {
  window.dispatchEvent(new Event(ONBOARDING_EVENT));
}
