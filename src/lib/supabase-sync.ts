/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from "./supabase";
import type { CalculoSalvo } from "./types";

const CALC_KEY = "odontofarma:calculos";
const PERFIL_KEY = "odontofarma:perfil";

function isBrowser() {
  return typeof window !== "undefined";
}

function notify() {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event("odontofarma:storage"));
}

export async function syncFromSupabase(userId: string) {
  if (!supabase || !isBrowser()) return;
  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (profile) {
      window.localStorage.setItem(
        PERFIL_KEY,
        JSON.stringify({
          nome: profile.nome ?? "",
          cro: profile.cro ?? "",
          uf: profile.uf ?? "",
          especialidade: profile.especialidade ?? "",
        })
      );
    }

    const { data: calculos } = await supabase
      .from("calculos")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (calculos) {
      window.localStorage.setItem(
        CALC_KEY,
        JSON.stringify(
          calculos.map((c: any) => ({
            id: c.id,
            criadoEm: c.criado_em ? new Date(c.criado_em).toLocaleDateString("pt-BR") : c.created_at ? new Date(c.created_at).toLocaleDateString("pt-BR") : "",
            crianca: {
              nome: c.crianca_nome ?? "",
              idadeMeses: c.idade_meses ?? 0,
              pesoKg: c.peso_kg ?? 0,
            },
            medicamentoId: c.medicamento_id,
            apresentacaoId: c.apresentacao_id,
            doseMgKg: c.dose_mg_kg,
            dosesPorDia: c.doses_por_dia,
            duracaoDias: c.duracao_dias,
            resultado: c.resultado,
          }))
        )
      );
    }
    notify();
  } catch {
    // ignore sync errors; local data remains available
  }
}

export async function pushCalculo(userId: string, calculo: CalculoSalvo) {
  if (!supabase) return;
  await supabase.from("calculos").upsert({
    id: calculo.id,
    user_id: userId,
    crianca_nome: calculo.crianca.nome,
    idade_meses: calculo.crianca.idadeMeses,
    peso_kg: calculo.crianca.pesoKg,
    medicamento_id: calculo.medicamentoId,
    apresentacao_id: calculo.apresentacaoId,
    dose_mg_kg: calculo.doseMgKg,
    doses_por_dia: calculo.dosesPorDia,
    duracao_dias: calculo.duracaoDias,
    resultado: calculo.resultado,
  });
}

export async function removeCalculoRemote(userId: string, id: string) {
  if (!supabase) return;
  await supabase.from("calculos").delete().eq("id", id).eq("user_id", userId);
}

export async function pushPerfil(userId: string, perfil: { nome: string; cro: string; uf: string; especialidade: string }) {
  if (!supabase) return;
  await supabase.from("profiles").upsert({
    id: userId,
    nome: perfil.nome,
    cro: perfil.cro,
    uf: perfil.uf,
    especialidade: perfil.especialidade,
  });
}