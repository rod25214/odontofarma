import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";
import type { CalculoSalvo, ResultadoCalculo } from "@/lib/types";

interface CalculoRow {
  id: string;
  crianca_nome: string | null;
  idade_meses: number | null;
  peso_kg: number | string | null;
  medicamento_id: string | null;
  apresentacao_id: string | null;
  dose_mg_kg: number | string | null;
  doses_por_dia: number | null;
  duracao_dias: number | null;
  resultado: ResultadoCalculo | null;
  created_at: string | null;
}

function mapCalculo(row: CalculoRow): CalculoSalvo {
  return {
    id: String(row.id),
    criadoEm: row.created_at ? new Date(row.created_at).toLocaleDateString("pt-BR") : "",
    crianca: {
      nome: String(row.crianca_nome ?? ""),
      idadeMeses: Number(row.idade_meses ?? 0),
      pesoKg: Number(row.peso_kg ?? 0),
    },
    medicamentoId: String(row.medicamento_id ?? ""),
    apresentacaoId: String(row.apresentacao_id ?? ""),
    doseMgKg: Number(row.dose_mg_kg ?? 0),
    dosesPorDia: Number(row.doses_por_dia ?? 0),
    duracaoDias: Number(row.duracao_dias ?? 0),
    resultado: row.resultado as ResultadoCalculo,
  };
}

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const { data, error } = await supabase
    .from("calculos")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: "Não foi possível carregar o histórico." }, { status: 500 });
  }
  return NextResponse.json({ calculos: (data ?? []).map((r) => mapCalculo(r as CalculoRow)) });
}

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  let body: Partial<CalculoSalvo>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!id || !body.crianca || !body.resultado) {
    return NextResponse.json({ error: "Cálculo inválido." }, { status: 400 });
  }

  const { error } = await supabase.from("calculos").upsert(
    {
      user_id: user.id,
      id,
      crianca_nome: body.crianca.nome ?? "",
      idade_meses: Number(body.crianca.idadeMeses) || 0,
      peso_kg: Number(body.crianca.pesoKg) || 0,
      medicamento_id: body.medicamentoId ?? "",
      apresentacao_id: body.apresentacaoId ?? "",
      dose_mg_kg: Number(body.doseMgKg) || 0,
      doses_por_dia: Number(body.dosesPorDia) || 0,
      duracao_dias: Number(body.duracaoDias) || 0,
      resultado: body.resultado,
      created_at: new Date().toISOString(),
    },
    { onConflict: "user_id,id" }
  );
  if (error) {
    return NextResponse.json({ error: "Não foi possível salvar o cálculo." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Cálculo não informado." }, { status: 400 });
  }

  const { error } = await supabase
    .from("calculos")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Não foi possível remover o cálculo." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
