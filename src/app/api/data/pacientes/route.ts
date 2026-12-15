import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";

interface PacienteRow {
  id: string;
  nome: string;
  peso_kg: number | string | null;
  idade_meses: number | null;
}

function mapPaciente(row: PacienteRow) {
  return {
    id: String(row.id),
    nome: String(row.nome ?? ""),
    pesoKg: Number(row.peso_kg ?? 0),
    idadeMeses: Number(row.idade_meses ?? 0),
  };
}

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const { data, error } = await supabase
    .from("pacientes")
    .select("id, nome, peso_kg, idade_meses")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: "Não foi possível carregar os pacientes." }, { status: 500 });
  }
  return NextResponse.json({ pacientes: (data ?? []).map((r) => mapPaciente(r as PacienteRow)) });
}

export async function POST(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const nome = typeof body.nome === "string" ? body.nome.trim() : "";
  if (!nome) {
    return NextResponse.json({ error: "Informe o nome do paciente." }, { status: 400 });
  }
  const pesoKg = Number(body.pesoKg) || 0;
  const idadeMeses = Math.round(Number(body.idadeMeses) || 0);

  const { data: existentes, error: errBusca } = await supabase
    .from("pacientes")
    .select("id, nome")
    .eq("user_id", user.id);
  if (errBusca) {
    return NextResponse.json({ error: "Não foi possível salvar o paciente." }, { status: 500 });
  }

  const existente = (existentes ?? []).find(
    (p) => String(p.nome ?? "").trim().toLowerCase() === nome.toLowerCase()
  ) as { id: string } | undefined;
  const id = existente?.id ?? `pac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const payload: Record<string, unknown> = {
    user_id: user.id,
    id,
    nome,
    peso_kg: pesoKg,
    idade_meses: idadeMeses,
  };
  if (!existente) payload.created_at = new Date().toISOString();

  const { error } = await supabase.from("pacientes").upsert(payload, { onConflict: "user_id,id" });
  if (error) {
    return NextResponse.json({ error: "Não foi possível salvar o paciente." }, { status: 500 });
  }
  return NextResponse.json({ paciente: { id, nome, pesoKg, idadeMeses } });
}

export async function DELETE(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Paciente não informado." }, { status: 400 });
  }

  const { error } = await supabase
    .from("pacientes")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Não foi possível remover o paciente." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
