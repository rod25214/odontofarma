"use client";

export const ONBOARDING_MOBILE_KEY = "odontofarma:onboarding-mobile:v1";
export const ONBOARDING_MOBILE_EVENT = "odontofarma:onboarding-mobile";
export const ONBOARDING_DESKTOP_KEY = "odontofarma:onboarding:v1";
export const ONBOARDING_DONE_EVENT = "odontofarma:onboarding-done";
export const ONBOARDING_MOBILE_DONE_EVENT = "odontofarma:onboarding-mobile-done";

export type MobileOnboardingAnswers = {
  perfil: string | null;
  como: string | null;
  dificuldade: string | null;
  frequencia: string | null;
  hoje: string | null;
  recursos: string[];
  ack: boolean;
};

export type MobileOnboardingRecord = {
  version: 1;
  completedAt: string;
  answers: MobileOnboardingAnswers;
  status?: "respondido" | "pulou";
};

export function lerOnboardingMobile(): MobileOnboardingRecord | null {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_MOBILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MobileOnboardingRecord;
    if (parsed?.version !== 1 || !parsed.answers) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function salvarOnboardingMobile(
  answers: MobileOnboardingAnswers,
  status: "respondido" | "pulou" = "respondido"
) {
  try {
    const record: MobileOnboardingRecord = {
      version: 1,
      completedAt: new Date().toISOString(),
      answers,
      status,
    };
    window.localStorage.setItem(ONBOARDING_MOBILE_KEY, JSON.stringify(record));
  } catch {
    // storage indisponível: segue sem salvar
  }
  return salvarOnboardingMobileNoSupabase(answers, status);
}

async function salvarOnboardingMobileNoSupabase(
  answers: MobileOnboardingAnswers,
  status: "respondido" | "pulou"
) {
  try {
    const res = await fetch("/api/data/onboarding", {
      method: "PUT",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, status }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Salva as respostas no Supabase (por usuário logado) sem mexer no
 * localStorage. Retorna true se o servidor aceitou. Nunca lança erro:
 * falha de rede ou de sessão não trava o onboarding.
 */
export async function sincronizarOnboardingMobile(
  answers: MobileOnboardingAnswers,
  status: "respondido" | "pulou"
) {
  return salvarOnboardingMobileNoSupabase(answers, status);
}

/**
 * Busca as respostas já salvas no Supabase para o usuário logado.
 * Retorna null se nunca respondeu/pulou ou se a busca falhar.
 */
export async function carregarOnboardingMobileDoSupabase(): Promise<MobileOnboardingRecord | null> {
  try {
    const res = await fetch("/api/data/onboarding", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      respostas?: {
        status?: unknown;
        answers?: Partial<MobileOnboardingAnswers>;
        updatedAt?: unknown;
      } | null;
    };
    const r = data.respostas;
    if (!r || !r.answers) return null;
    return {
      version: 1,
      completedAt: typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
      answers: {
        perfil: typeof r.answers.perfil === "string" ? r.answers.perfil : null,
        como: typeof r.answers.como === "string" ? r.answers.como : null,
        dificuldade: typeof r.answers.dificuldade === "string" ? r.answers.dificuldade : null,
        frequencia: typeof r.answers.frequencia === "string" ? r.answers.frequencia : null,
        hoje: typeof r.answers.hoje === "string" ? r.answers.hoje : null,
        recursos: Array.isArray(r.answers.recursos) ? r.answers.recursos.filter((x) => typeof x === "string") : [],
        ack: r.answers.ack === true,
      },
      status: r.status === "respondido" ? "respondido" : "pulou",
    };
  } catch {
    return null;
  }
}

export function abrirOnboardingMobile() {
  window.dispatchEvent(new Event(ONBOARDING_MOBILE_EVENT));
}
