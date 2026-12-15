"use client";

export const ONBOARDING_MOBILE_KEY = "odontofarma:onboarding-mobile:v1";
export const ONBOARDING_MOBILE_EVENT = "odontofarma:onboarding-mobile";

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

export function salvarOnboardingMobile(answers: MobileOnboardingAnswers) {
  try {
    const record: MobileOnboardingRecord = {
      version: 1,
      completedAt: new Date().toISOString(),
      answers,
    };
    window.localStorage.setItem(ONBOARDING_MOBILE_KEY, JSON.stringify(record));
  } catch {
    // storage indisponível: segue sem salvar
  }
}

export function abrirOnboardingMobile() {
  window.dispatchEvent(new Event(ONBOARDING_MOBILE_EVENT));
}
