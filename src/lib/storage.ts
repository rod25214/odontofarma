import type { CalculoSalvo, DadosCrianca } from "./types";

export interface PacienteSalvo {
  id: string;
  nome: string;
  pesoKg: number;
  idadeMeses: number;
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

export const PERFIL_VAZIO: PerfilProfissional = {
  nome: "",
  cro: "",
  uf: "",
  especialidade: "",
  clinica: "",
  endereco: "",
  telefone: "",
  logoDataUrl: "",
};

export interface ItemCatalogoSalvo {
  id: string;
  produto: string;
  substancia: string;
  apresentacao: string;
  laboratorio: string;
  tarja: string;
  url: string;
  salvoEm: string;
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: init?.body
      ? { "Content-Type": "application/json", ...(init?.headers ?? {}) }
      : init?.headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = typeof data?.error === "string" ? data.error : "Não foi possível acessar os dados salvos.";
    throw new Error(msg);
  }
  return data as T;
}

function notifyStorage() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("odontofarma:storage"));
  }
}

export function subscribeStorage(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const custom = () => callback();
  window.addEventListener("odontofarma:storage", custom);
  return () => window.removeEventListener("odontofarma:storage", custom);
}

export async function loadCalculos(): Promise<CalculoSalvo[]> {
  const { calculos } = await api<{ calculos: CalculoSalvo[] }>("/api/data/calculos");
  return Array.isArray(calculos) ? calculos : [];
}

export async function saveCalculo(calculo: CalculoSalvo) {
  await api("/api/data/calculos", { method: "POST", body: JSON.stringify(calculo) });
  notifyStorage();
}

export async function removeCalculo(id: string) {
  await api(`/api/data/calculos?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  notifyStorage();
}

export async function loadPacientes(): Promise<PacienteSalvo[]> {
  const { pacientes } = await api<{ pacientes: PacienteSalvo[] }>("/api/data/pacientes");
  return Array.isArray(pacientes) ? pacientes : [];
}

export async function savePaciente(p: Omit<PacienteSalvo, "id">): Promise<PacienteSalvo> {
  const { paciente } = await api<{ paciente: PacienteSalvo }>("/api/data/pacientes", {
    method: "POST",
    body: JSON.stringify(p),
  });
  notifyStorage();
  return paciente;
}

export async function removePaciente(id: string) {
  await api(`/api/data/pacientes?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  notifyStorage();
}

export async function loadPerfil(): Promise<PerfilProfissional> {
  const { perfil } = await api<{ perfil: PerfilProfissional | null }>("/api/data/perfil");
  return perfil ?? PERFIL_VAZIO;
}

export async function savePerfil(perfil: PerfilProfissional) {
  await api("/api/data/perfil", { method: "PUT", body: JSON.stringify(perfil) });
  notifyStorage();
}

export async function loadCatalogo(): Promise<{ salvos: ItemCatalogoSalvo[]; sugestoesCarregadas: boolean }> {
  const data = await api<{ salvos: ItemCatalogoSalvo[]; sugestoesCarregadas: boolean }>("/api/data/catalogo");
  return {
    salvos: Array.isArray(data.salvos) ? data.salvos : [],
    sugestoesCarregadas: Boolean(data.sugestoesCarregadas),
  };
}

export async function saveCatalogo(salvos: ItemCatalogoSalvo[], sugestoesCarregadas?: boolean) {
  await api("/api/data/catalogo", {
    method: "PUT",
    body: JSON.stringify({ salvos, sugestoesCarregadas }),
  });
  notifyStorage();
}

export function makeCalculoId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export type { DadosCrianca };
