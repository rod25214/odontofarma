import type { CalculoSalvo, DadosCrianca } from "./types";
import { supabase } from "./supabase";
import {
  pushCalculo,
  removeCalculoRemote,
  pushPerfil,
} from "./supabase-sync";

const CALC_KEY = "odontofarma:calculos";
const PERFIL_KEY = "odontofarma:perfil";
const PACIENTES_KEY = "odontofarma:pacientes";

export interface PacienteSalvo {
  id: string;
  nome: string;
  pesoKg: number;
  idadeMeses: number;
}

export function getPacientes(): PacienteSalvo[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(PACIENTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePaciente(p: Omit<PacienteSalvo, "id">): string {
  if (!isBrowser()) return "";
  const list = getPacientes();
  const existente = list.find(
    (x) => x.nome.trim().toLowerCase() === p.nome.trim().toLowerCase()
  );
  const id = existente?.id ?? `pac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const registro: PacienteSalvo = { ...p, nome: p.nome.trim(), id };
  const next = existente
    ? list.map((x) => (x.id === id ? registro : x))
    : [registro, ...list];
  window.localStorage.setItem(PACIENTES_KEY, JSON.stringify(next.slice(0, 50)));
  notifyStorage();
  return id;
}

export function removePaciente(id: string) {
  if (!isBrowser()) return;
  window.localStorage.setItem(
    PACIENTES_KEY,
    JSON.stringify(getPacientes().filter((p) => p.id !== id))
  );
  notifyStorage();
}

export interface PerfilProfissional {
  nome: string;
  cro: string;
  uf: string;
  especialidade: string;
  clinica?: string;
  endereco?: string;
  telefone?: string;
  logoDataUrl?: string;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function notifyStorage() {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event("odontofarma:storage"));
}

export function subscribeStorage(callback: () => void) {
  if (!isBrowser()) return () => {};
  const handler = (e: StorageEvent) => {
    if (!e.key || e.key === CALC_KEY || e.key === PERFIL_KEY || e.key === PACIENTES_KEY) callback();
  };
  const custom = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener("odontofarma:storage", custom);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("odontofarma:storage", custom);
  };
}

export function getCalculosSnapshot() {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(CALC_KEY);
}

export function getCalculosServerSnapshot() {
  return null;
}

export function getPerfilSnapshot() {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(PERFIL_KEY);
}

export function getPerfilServerSnapshot() {
  return null;
}

export function getCalculos(): CalculoSalvo[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CALC_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCalculo(calculo: CalculoSalvo) {
  if (!isBrowser()) return;
  const list = getCalculos();
  list.unshift(calculo);
  // keep last 200
  window.localStorage.setItem(CALC_KEY, JSON.stringify(list.slice(0, 200)));
  notifyStorage();
  if (supabase) {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) pushCalculo(data.user.id, calculo).catch(() => {});
    });
  }
}

export function getPerfil(): PerfilProfissional {
  if (!isBrowser()) return { nome: "", cro: "", uf: "", especialidade: "", clinica: "", endereco: "", telefone: "", logoDataUrl: "" };
  try {
    const raw = window.localStorage.getItem(PERFIL_KEY);
    if (!raw) return { nome: "", cro: "", uf: "", especialidade: "", clinica: "", endereco: "", telefone: "", logoDataUrl: "" };
    const parsed = JSON.parse(raw);
    return {
      nome: parsed?.nome ?? "",
      cro: parsed?.cro ?? "",
      uf: parsed?.uf ?? "",
      especialidade: parsed?.especialidade ?? "",
      clinica: parsed?.clinica ?? "",
      endereco: parsed?.endereco ?? "",
      telefone: parsed?.telefone ?? "",
      logoDataUrl: parsed?.logoDataUrl ?? "",
    };
  } catch {
    return { nome: "", cro: "", uf: "", especialidade: "" };
  }
}

export function savePerfil(perfil: PerfilProfissional) {
  if (!isBrowser()) return;
  window.localStorage.setItem(PERFIL_KEY, JSON.stringify(perfil));
  notifyStorage();
  if (supabase) {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) pushPerfil(data.user.id, perfil).catch(() => {});
    });
  }
}

export function removeCalculo(id: string) {
  if (!isBrowser()) return;
  const next = getCalculos().filter((c) => c.id !== id);
  window.localStorage.setItem(CALC_KEY, JSON.stringify(next));
  notifyStorage();
  if (supabase) {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) removeCalculoRemote(data.user.id, id).catch(() => {});
    });
  }
}

export function makeCalculoId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}


export type { DadosCrianca };
