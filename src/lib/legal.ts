"use client";

export const PRIVACIDADE_VERSAO = "1.0";
export const TERMOS_VERSAO = "1.0";
export const COOKIES_VERSAO = "1.0";

export const ACEITE_KEY = "odontofarma:aceite:v1";
export const ACEITE_EVENT = "odontofarma:aceite";

export type AceiteTipo = "privacidade" | "termos" | "cookies";

export type AceiteInfo = {
  versao: string;
  aceitoEm: string | null;
};

export type Aceites = Record<AceiteTipo, AceiteInfo>;

export type AceitesRecord = {
  version: 1;
  aceitosEm: string;
  aceites: Aceites;
  origem: "app";
};

export const ACEITES_VAZIOS: Aceites = {
  privacidade: { versao: "", aceitoEm: null },
  termos: { versao: "", aceitoEm: null },
  cookies: { versao: "", aceitoEm: null },
};

export function lerAceiteLocal(): AceitesRecord | null {
  try {
    const raw = window.localStorage.getItem(ACEITE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AceitesRecord;
    if (parsed?.version !== 1 || !parsed.aceites) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function aceiteEstaAtual(aceites: Aceites | null | undefined): boolean {
  if (!aceites) return false;
  return (
    aceites.privacidade?.versao === PRIVACIDADE_VERSAO &&
    aceites.termos?.versao === TERMOS_VERSAO &&
    aceites.cookies?.versao === COOKIES_VERSAO &&
    Boolean(aceites.privacidade?.aceitoEm) &&
    Boolean(aceites.termos?.aceitoEm) &&
    Boolean(aceites.cookies?.aceitoEm)
  );
}

export async function carregarAceitesDoSupabase(): Promise<Aceites | null> {
  try {
    const res = await fetch("/api/data/aceites", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      aceites?: Aceites | null;
      indisponivel?: boolean;
    };
    if (data.indisponivel) return null;
    if (!data.aceites) return null;
    return data.aceites;
  } catch {
    return null;
  }
}

/**
 * Salva o aceite dos três textos no Supabase (por usuário logado) e em
 * reserva local. Retorna `ok` quando o Supabase confirma. Quando há
 * problema de rede ou a tabela ainda não existe, o aceite fica salvo
 * só no aparelho e é enviado de novo na próxima abertura (ver
 * `sincronizarAceiteLocal`). Nunca libera sem aceite.
 */
export type ResultadoAceite = { ok: boolean; local: AceitesRecord | null };

function salvarReservaLocal(): AceitesRecord | null {
  try {
    const agora = new Date().toISOString();
    const aceites: Aceites = {
      privacidade: { versao: PRIVACIDADE_VERSAO, aceitoEm: agora },
      termos: { versao: TERMOS_VERSAO, aceitoEm: agora },
      cookies: { versao: COOKIES_VERSAO, aceitoEm: agora },
    };
    const record: AceitesRecord = { version: 1, aceitosEm: agora, aceites, origem: "app" };
    window.localStorage.setItem(ACEITE_KEY, JSON.stringify(record));
    return record;
  } catch {
    return null;
  }
}

async function enviarAceites(aceites: Aceites): Promise<boolean> {
  const res = await fetch("/api/data/aceites", {
    method: "PUT",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aceites, origem: "app" }),
  });
  return res.ok;
}

export async function registrarAceite(): Promise<ResultadoAceite> {
  const local = salvarReservaLocal();
  try {
    return { ok: await enviarAceites(local?.aceites ?? ACEITES_VAZIOS), local };
  } catch {
    return { ok: false, local };
  }
}

/** Reenvia para o Supabase o aceite que ficou só no aparelho. */
export async function sincronizarAceiteLocal(): Promise<boolean> {
  const local = lerAceiteLocal();
  if (!local || !aceiteEstaAtual(local.aceites)) return false;
  try {
    return await enviarAceites(local.aceites);
  } catch {
    return false;
  }
}

/** Mantido por compatibilidade: true só quando o Supabase confirma. */
export async function registrarAceites(): Promise<boolean> {
  return (await registrarAceite()).ok;
}
