"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  ShieldAlert,
} from "lucide-react";
import { cn } from "cn";
import {
  ONBOARDING_MOBILE_EVENT,
  ONBOARDING_MOBILE_DONE_EVENT,
  carregarOnboardingMobileDoSupabase,
  lerOnboardingMobile,
  salvarOnboardingMobile,
  sincronizarOnboardingMobile,
  type MobileOnboardingAnswers,
} from "@/lib/onboarding";
import type { Pergunta } from "@/lib/onboarding-data";

const BLUE_CARD = "#0072CE";
const BLUE_DEEP = "#005BA3";
const BLUE_LIGHT = "#0A8AEC";
const BLUE_ICON_BG = "#0B2A44";
const BLUE_ICON_TEXT = "#38A8FF";
const BG = "#121212";
const SURFACE = "#1B1B1C";
const SURFACE_BORDER = "#2C2C2E";
const TEXT = "#F4F4F5";
const MUTED = "#A1A1AA";
const WHITE = "#FFFFFF";

const TOTAL = 7;

const PERGUNTAS: Pergunta[] = [
  {
    key: "perfil",
    title: "Qual é o seu perfil?",
    options: [
      { id: "cd", label: "Cirurgião-dentista", desc: "Clínica geral", badge: "CD", icon: GraduationCap },
      { id: "op", label: "Odontopediatra", desc: "Especialista", badge: "OP", icon: GraduationCap },
      { id: "es", label: "Estudante", desc: "Graduação", badge: "ES", icon: GraduationCap },
      { id: "pg", label: "Pós-graduando", desc: "Residência, mestrado, doutorado", badge: "PG", icon: GraduationCap },
    ],
  },
  {
    key: "como",
    title: "Como você conheceu o OdontoFarma?",
    options: [
      { id: "ind", label: "Indicação", desc: "Colega, professor ou amigo", icon: GraduationCap },
      { id: "redes", label: "Redes sociais", desc: "Instagram, TikTok, LinkedIn", icon: GraduationCap },
      { id: "bus", label: "Busca na internet", desc: "Google ou outro buscador", icon: GraduationCap },
      { id: "fac", label: "Faculdade ou evento", desc: "Aula, congresso ou apresentação", icon: GraduationCap },
      { id: "tcc", label: "Apresentação do TCC", desc: "Banca ou divulgação do trabalho", icon: GraduationCap },
    ],
  },
  {
    key: "dificuldade",
    title: "Onde você sente mais dificuldade no cálculo de medicamentos?",
    options: [
      { id: "peso", label: "Dose por peso", desc: "Cálculo em mg/kg", icon: GraduationCap },
      { id: "vol", label: "Conversão para volume", desc: "mL, gotas, comprimidos", icon: GraduationCap },
      { id: "anest", label: "Dose máxima de anestésico", desc: "Limites de segurança por criança", icon: GraduationCap },
      { id: "esc", label: "Escolha do medicamento", desc: "Qual fármaco e apresentação usar", icon: GraduationCap },
      { id: "int", label: "Intervalos e duração", desc: "Frequência e dias de uso", icon: GraduationCap },
    ],
  },
  {
    key: "frequencia",
    title: "Com que frequência você atende crianças?",
    options: [
      { id: "d", label: "Todos os dias", icon: GraduationCap },
      { id: "s", label: "Algumas vezes por semana", icon: GraduationCap },
      { id: "o", label: "De vez em quando", icon: GraduationCap },
      { id: "n", label: "Ainda estou estudando", icon: GraduationCap },
    ],
  },
  {
    key: "hoje",
    title: "Como você calcula as doses hoje?",
    options: [
      { id: "cab", label: "De cabeça", icon: GraduationCap },
      { id: "cal", label: "Calculadora comum", icon: GraduationCap },
      { id: "pla", label: "Planilhas ou anotações", icon: GraduationCap },
      { id: "app", label: "Outros aplicativos", icon: GraduationCap },
      { id: "liv", label: "Bulas e livros", icon: GraduationCap },
    ],
  },
  {
    key: "recursos",
    title: "O que mais ajudaria na sua rotina?",
    hint: "Escolha quantos quiser.",
    multi: true,
    options: [
      { id: "calc", label: "Calculadora de doses", desc: "Doses e volumes automáticos", icon: GraduationCap },
      { id: "cat", label: "Catálogo de medicamentos", desc: "Consulta rápida de referência", icon: GraduationCap },
      { id: "rec", label: "Receitas prontas", desc: "Prescrições organizadas", icon: GraduationCap },
      { id: "his", label: "Histórico de cálculos", desc: "Cálculos salvos na conta", icon: GraduationCap },
      { id: "est", label: "Casos interativos", desc: "Estudo e treino clínico", icon: GraduationCap },
    ],
  },
  {
    key: "ack",
    title: "Antes de entrar, um aviso importante.",
    notice: true,
    options: [
      { id: "ok", label: "Li e entendi o aviso", icon: Check },
    ],
  },
];

function Mascote({ size = 210 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Dentinho, mascote do OdontoFarma"
      style={{ flex: "none" }}
    >
      <path
        d="M60 12C50 6 32 8 25 26C19 42 28 54 30 74C31 90 35 108 44 108C52 108 52 90 60 90C68 90 68 108 76 108C85 108 89 90 90 74C92 54 101 42 95 26C88 8 70 6 60 12Z"
        fill="#fff"
        stroke="#BFE3FF"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M34 28Q38 21 47 20" stroke="#BFE3FF" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="46" cy="46" r="5" fill="#0B2A44" />
      <circle cx="74" cy="46" r="5" fill="#0B2A44" />
      <circle cx="37" cy="58" r="5" fill="#BFE3FF" />
      <circle cx="83" cy="58" r="5" fill="#BFE3FF" />
      <path d="M49 60Q60 72 71 60" stroke="#0B2A44" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function BolhaTitulo({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex items-center gap-2 px-5 pt-5 pb-4">
      <Mascote size={84} />
      <div
        className="relative flex-1 p-3.5"
        style={{
          border: `1px solid ${SURFACE_BORDER}`,
          borderRadius: 18,
          background: SURFACE,
          color: TEXT,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -8,
            top: "50%",
            marginTop: -7,
            width: 13,
            height: 13,
            background: SURFACE,
            borderLeft: `1px solid ${SURFACE_BORDER}`,
            borderBottom: `1px solid ${SURFACE_BORDER}`,
            transform: "rotate(45deg)",
          }}
        />
        <h1
          className="relative m-0"
          style={{ fontSize: 19, lineHeight: 1.3, fontWeight: 700, color: TEXT }}
        >
          {title}
        </h1>
        {hint ? (
          <div className="relative mt-1" style={{ fontSize: 14, fontWeight: 500, color: MUTED }}>
            {hint}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function BotaoVoltar({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Voltar"
      onClick={onClick}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent"
    >
      <ArrowLeft className="size-6" style={{ color: MUTED }} strokeWidth={2.6} />
    </button>
  );
}

export function OnboardingMobile() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<MobileOnboardingAnswers>({
    perfil: null,
    como: null,
    dificuldade: null,
    frequencia: null,
    hoje: null,
    recursos: [],
    ack: false,
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  const concluir = useCallback(
    (finalAnswers: MobileOnboardingAnswers, status: "respondido" | "pulou" = "respondido") => {
      salvarOnboardingMobile(finalAnswers, status);
      window.dispatchEvent(new Event(ONBOARDING_MOBILE_DONE_EVENT));
      setVisible(false);
    },
    []
  );

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const abrir = () => {
      if (!window.matchMedia("(max-width: 767px)").matches) return;
      const saved = lerOnboardingMobile();
      if (saved) setAnswers(saved.answers);
      setStep(0);
      setVisible(true);
    };

    // Primeira vez neste aparelho: pode já ter respondido/pulado em outro
    // aparelho. O Supabase decide; o localStorage local é só reserva.
    if (!lerOnboardingMobile()) {
      timer = window.setTimeout(async () => {
        if (!window.matchMedia("(max-width: 767px)").matches) return;
        const remoto = await carregarOnboardingMobileDoSupabase();
        if (cancelled) return;
        if (remoto) {
          salvarOnboardingMobile(remoto.answers, remoto.status ?? "respondido");
          return;
        }
        if (!cancelled) setVisible(true);
      }, 500);
    }
    window.addEventListener(ONBOARDING_MOBILE_EVENT, abrir);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      window.removeEventListener(ONBOARDING_MOBILE_EVENT, abrir);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const el = document.body;
    const prev = el.style.overflow;
    el.style.overflow = "hidden";
    scrollRef.current?.scrollTo({ top: 0 });
    return () => {
      el.style.overflow = prev;
    };
  }, [visible, step]);

  if (!visible) return null;

  const isSplash = step === 0;
  const isQuestion = step >= 1 && step <= TOTAL;
  const isHub = step === TOTAL + 1;
  const pergunta = isQuestion ? PERGUNTAS[step - 1] : null;
  const progress = isQuestion ? Math.round((step / (TOTAL + 1)) * 100) : 0;

  function selecionar(perguntaAtual: Pergunta, id: string) {
    setAnswers((prev) => {
      if (perguntaAtual.multi) {
        const cur = prev.recursos.slice();
        const i = cur.indexOf(id);
        if (i >= 0) cur.splice(i, 1);
        else cur.push(id);
        return { ...prev, recursos: cur };
      }
      if (perguntaAtual.key === "ack") {
        return { ...prev, ack: id === "ok" ? !prev.ack : prev.ack };
      }
      return { ...prev, [perguntaAtual.key]: id };
    });
  }

  function selecionado(perguntaAtual: Pergunta, id: string) {
    if (perguntaAtual.multi) return answers.recursos.includes(id);
    if (perguntaAtual.key === "ack") return answers.ack;
    return (answers as unknown as Record<string, unknown>)[perguntaAtual.key] === id;
  }

  function podeContinuar() {
    if (!pergunta) return false;
    if (pergunta.multi) return answers.recursos.length > 0;
    if (pergunta.key === "ack") return answers.ack;
    return Boolean((answers as unknown as Record<string, unknown>)[pergunta.key]);
  }

  function continuar() {
    if (!pergunta || !podeContinuar()) return;
    if (step === TOTAL) {
      const finalAnswers = { ...answers };
      salvarOnboardingMobile(finalAnswers, "respondido");
      setStep(TOTAL + 1);
      return;
    }
    setStep((s) => s + 1);
  }

  function voltar() {
    if (isHub) {
      setStep(TOTAL);
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  }

  function entrar() {
    concluir(answers, "respondido");
  }

  function pular() {
    // Pular também salva no Supabase, com a marca de pulado e o que já foi
    // respondido até aqui (vazio se pulou na tela inicial).
    void sincronizarOnboardingMobile(answers, "pulou");
    concluir(answers, "pulou");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Onboarding OdontoFarma"
      className="fixed inset-0 z-[100] overflow-hidden md:hidden"
      style={{ background: BG, color: TEXT, fontFamily: "var(--font-sans)" }}
    >
      {isSplash ? (
        <div className="flex h-full flex-col px-5 pt-5 pb-8" style={{ background: BG }}>
          <div
            className="relative flex flex-col items-center overflow-hidden px-6 pt-8"
            style={{ borderRadius: 28, background: BLUE_CARD, height: "48%" }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: -50,
                right: -40,
                width: 190,
                height: 190,
                borderRadius: "50%",
                background: WHITE,
                opacity: 0.08,
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                bottom: 60,
                left: -36,
                width: 110,
                height: 110,
                borderRadius: "50%",
                background: WHITE,
                opacity: 0.08,
              }}
            />
            <div className="relative" style={{ fontSize: 15, fontWeight: 600, color: WHITE }}>
              OdontoFarma
            </div>
            <div className="relative mt-0.5" style={{ fontSize: 14, fontWeight: 500, color: WHITE }}>
              Farmacologia odontopediátrica
            </div>
            <div className="relative flex flex-1 items-center justify-center">
              <Mascote size={210} />
            </div>
          </div>
          <h1 className="mx-1 mt-7 mb-2.5" style={{ fontSize: 32, lineHeight: 1.15, fontWeight: 800, letterSpacing: -0.5, color: TEXT }}>
            Bem-vindo ao OdontoFarma.
          </h1>
          <p className="mx-1" style={{ fontSize: 16, lineHeight: 1.45, fontWeight: 500, color: MUTED }}>
            Responda 6 perguntas rápidas para nos ajudar a melhorar o app. Leva menos de 1 minuto.
          </p>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => setStep(1)}
            className="mt-4 w-full cursor-pointer border-0"
            style={{
              padding: 16,
              borderRadius: 16,
              background: BLUE_CARD,
              color: WHITE,
              fontSize: 17,
              fontWeight: 700,
              boxShadow: `0 4px 0 ${BLUE_DEEP}`,
              minHeight: 54,
            }}
          >
            Começar
          </button>
          <button
            type="button"
            onClick={pular}
            className="mt-3.5 w-full cursor-pointer"
            style={{
              padding: 16,
              borderRadius: 16,
              border: `2px solid ${SURFACE_BORDER}`,
              background: SURFACE,
              color: TEXT,
              fontSize: 17,
              fontWeight: 700,
              boxShadow: `0 4px 0 ${SURFACE_BORDER}`,
              minHeight: 54,
            }}
          >
            Pular e entrar no app
          </button>
        </div>
      ) : null}

      {isQuestion && pergunta ? (
        <div className="flex h-full flex-col" style={{ background: BG }}>
          <div className="flex items-center gap-3.5 px-5 pt-12">
            <BotaoVoltar onClick={voltar} />
            <div
              className="h-3.5 flex-1 overflow-hidden rounded-full"
              style={{ background: SURFACE_BORDER }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progresso ${step} de ${TOTAL}`}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${progress}%`, background: BLUE_LIGHT, transition: "width .3s" }}
              />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: MUTED, minWidth: 30, textAlign: "right" }}>
              {step}/{TOTAL}
            </div>
          </div>

          <BolhaTitulo title={pergunta.title} hint={pergunta.hint} />

          {pergunta.notice ? (
            <div
              className="mx-5 mb-3.5 flex gap-3 p-4"
              style={{ border: "1px solid #5A3A1A", borderRadius: 18, background: "#2A1A10" }}
            >
              <ShieldAlert className="mt-0.5 size-6 shrink-0" style={{ color: "#FBBF24" }} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#FBBF24" }}>Aviso de segurança</div>
                <div className="mt-1" style={{ fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: "#FBBF24" }}>
                  Dados farmacológicos são de referência educacional. Valide com fontes oficiais antes de prescrever e não utilize doses não validadas em prescrições reais.
                </div>
              </div>
            </div>
          ) : null}

          <div ref={scrollRef} className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-5 pt-0 pb-4">
            {pergunta.options.map((op) => {
              const sel = selecionado(pergunta, op.id);
              const border = sel ? BLUE_LIGHT : SURFACE_BORDER;
              const bg = sel ? BLUE_ICON_BG : SURFACE;
              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => selecionar(pergunta, op.id)}
                  aria-pressed={sel}
                  className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-3 text-left"
                  style={{
                    minHeight: 62,
                    borderRadius: 16,
                    border: `2px solid ${border}`,
                    borderBottomWidth: 4,
                    background: bg,
                  }}
                >
                  {op.badge ? (
                    <span
                      className="flex size-10 shrink-0 items-center justify-center"
                      style={{ borderRadius: 12, background: BLUE_ICON_BG, color: BLUE_ICON_TEXT, fontSize: 14, fontWeight: 700 }}
                    >
                      {op.badge}
                    </span>
                  ) : null}
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span style={{ fontSize: 17, fontWeight: 600, color: TEXT }}>{op.label}</span>
                    {op.desc ? (
                      <span style={{ fontSize: 14, fontWeight: 500, color: MUTED }}>{op.desc}</span>
                    ) : null}
                  </span>
                  {pergunta.multi ? (
                    <span
                      className="flex size-6 shrink-0 items-center justify-center"
                      style={{
                        borderRadius: 8,
                        border: `2px solid ${sel ? BLUE_LIGHT : "#71717A"}`,
                        background: sel ? BLUE_LIGHT : "transparent",
                      }}
                    >
                      {sel ? <Check className="size-4 text-white" strokeWidth={3.2} /> : null}
                    </span>
                  ) : pergunta.key === "ack" ? (
                    <span
                      className="flex size-6 shrink-0 items-center justify-center"
                      style={{
                        borderRadius: 8,
                        border: `2px solid ${sel ? BLUE_LIGHT : "#71717A"}`,
                        background: sel ? BLUE_LIGHT : "transparent",
                      }}
                    >
                      {sel ? <Check className="size-4 text-white" strokeWidth={3.2} /> : null}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="border-t px-5 pt-4 pb-6" style={{ borderColor: SURFACE_BORDER, background: BG }}>
            <button
              type="button"
              onClick={continuar}
              disabled={!podeContinuar()}
              className={cn("w-full border-0", podeContinuar() ? "cursor-pointer" : "cursor-not-allowed")}
              style={{
                padding: 16,
                borderRadius: 16,
                background: podeContinuar() ? BLUE_CARD : "#2A2A2C",
                color: podeContinuar() ? WHITE : MUTED,
                fontSize: 17,
                fontWeight: 700,
                boxShadow: podeContinuar() ? `0 4px 0 ${BLUE_DEEP}` : "0 4px 0 #1F1F21",
                minHeight: 54,
              }}
            >
              Continuar
            </button>
          </div>
        </div>
      ) : null}

      {isHub ? (
        <div className="flex h-full flex-col" style={{ background: BG }}>
          <div className="pt-12">
            <BotaoVoltar onClick={voltar} />
          </div>
          <BolhaTitulo title="Obrigado pelas respostas! O que você quer fazer agora?" />
          <div className="flex flex-col gap-3 px-5 pt-1">
            <Link
              href="/tcc"
              onClick={() => concluir(answers, "respondido")}
              className="flex min-h-[84px] w-full items-center gap-3.5 p-4 text-left no-underline"
              style={{
                borderRadius: 18,
                border: `2px solid ${SURFACE_BORDER}`,
                borderBottom: `4px solid ${SURFACE_BORDER}`,
                background: SURFACE,
              }}
            >
              <span
                className="flex size-12 shrink-0 items-center justify-center"
                style={{ borderRadius: 14, background: BLUE_ICON_BG }}
              >
                <BookOpen className="size-6" style={{ color: BLUE_ICON_TEXT }} />
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span style={{ fontSize: 17, fontWeight: 700, color: TEXT }}>Conhecer o projeto (TCC)</span>
                <span style={{ fontSize: 14, lineHeight: 1.35, fontWeight: 500, color: MUTED }}>
                  Entenda por que o OdontoFarma foi criado e acesse o trabalho.
                </span>
              </span>
            </Link>
            <a
              href="https://cursos.cruzeirodosul.edu.br/grad-odontologia-cruzeiro-do-sul/p"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[84px] w-full items-center gap-3.5 p-4 text-left no-underline"
              style={{
                borderRadius: 18,
                border: `2px solid ${SURFACE_BORDER}`,
                borderBottom: `4px solid ${SURFACE_BORDER}`,
                background: SURFACE,
              }}
            >
              <span
                className="flex size-12 shrink-0 items-center justify-center"
                style={{ borderRadius: 14, background: BLUE_ICON_BG }}
              >
                <GraduationCap className="size-6" style={{ color: BLUE_ICON_TEXT }} />
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span style={{ fontSize: 17, fontWeight: 700, color: TEXT }}>Informações da faculdade</span>
                <span style={{ fontSize: 14, lineHeight: 1.35, fontWeight: 500, color: MUTED }}>
                  Instituição, curso e orientação do projeto.
                </span>
              </span>
            </a>
            <button
              type="button"
              onClick={entrar}
              className="flex min-h-[84px] w-full cursor-pointer items-center gap-3.5 p-4 text-left"
              style={{
                borderRadius: 18,
                border: `2px solid ${BLUE_CARD}`,
                borderBottom: `4px solid ${BLUE_DEEP}`,
                background: BLUE_CARD,
              }}
            >
              <span
                className="flex size-12 shrink-0 items-center justify-center"
                style={{ borderRadius: 14, background: "rgba(255,255,255,.2)" }}
              >
                <ArrowRight className="size-6 text-white" />
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <span style={{ fontSize: 17, fontWeight: 700, color: WHITE }}>Entrar no app</span>
                <span style={{ fontSize: 14, lineHeight: 1.35, fontWeight: 500, color: WHITE }}>
                  Ir direto para o painel clínico.
                </span>
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
