import type { CalculoSalvo, DadosCrianca } from "./types";
import { getStorageScope, migrateLegacyKey, scopedKey } from "./user-storage";

function calcKey() {
  migrateLegacyKey("calculos");
  return scopedKey("calculos");
}

function perfilKey() {
  migrateLegacyKey("perfil");
  return scopedKey("perfil");
}

function pacientesKey() {
  migrateLegacyKey("pacientes");
  return scopedKey("pacientes");
}

export interface PacienteSalvo {
  id: string;
  nome: string;
  pesoKg: number;
  idadeMeses: number;
}

export function getPacientes(): PacienteSalvo[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(pacientesKey());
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
  window.localStorage.setItem(pacientesKey(), JSON.stringify(next.slice(0, 50)));
  notifyStorage();
  return id;
}

export function removePaciente(id: string) {
  if (!isBrowser()) return;
  window.localStorage.setItem(
    pacientesKey(),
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
    if (!e.key || e.key.startsWith(`odontofarma:${getStorageScope()}:`)) callback();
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
  return window.localStorage.getItem(calcKey());
}

export function getCalculosServerSnapshot() {
  return null;
}

export function getPerfilSnapshot() {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(perfilKey());
}

export function getPerfilServerSnapshot() {
  return null;
}

export function getCalculos(): CalculoSalvo[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(calcKey());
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
  window.localStorage.setItem(calcKey(), JSON.stringify(list.slice(0, 200)));
  notifyStorage();
}

export function getPerfil(): PerfilProfissional {
  if (!isBrowser()) return { nome: "", cro: "", uf: "", especialidade: "", clinica: "", endereco: "", telefone: "", logoDataUrl: "" };
  try {
    const raw = window.localStorage.getItem(perfilKey());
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
  window.localStorage.setItem(perfilKey(), JSON.stringify(perfil));
  notifyStorage();
}

export function removeCalculo(id: string) {
  if (!isBrowser()) return;
  const next = getCalculos().filter((c) => c.id !== id);
  window.localStorage.setItem(calcKey(), JSON.stringify(next));
  notifyStorage();
}

export function makeCalculoId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}


export type { DadosCrianca };
