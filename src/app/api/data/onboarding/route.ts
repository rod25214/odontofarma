import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";

const txtOrNull = (v: unknown): string | null =>
  typeof v === "string" && v.length > 0 ? v : null;

const strArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const { data, error } = await supabase
    .from("onboarding_respostas")
    .select("status, perfil, como, dificuldade, frequencia, hoje, recursos, ack, answers, created_at, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    return NextResponse.json({ error: "Não foi possível carregar as respostas." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ respostas: null });

  return NextResponse.json({
    respostas: {
      status: data.status === "respondido" ? "respondido" : "pulou",
      answers: data.answers ?? {},
      perfil: data.perfil ?? null,
      como: data.como ?? null,
      dificuldade: data.dificuldade ?? null,
      frequencia: data.frequencia ?? null,
      hoje: data.hoje ?? null,
      recursos: Array.isArray(data.recursos) ? data.recursos : [],
      ack: Boolean(data.ack),
      createdAt: data.created_at ?? null,
      updatedAt: data.updated_at ?? null,
    },
  });
}

export async function PUT(req: NextRequest) {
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

  const answers =
    body.answers && typeof body.answers === "object" && !Array.isArray(body.answers)
      ? (body.answers as Record<string, unknown>)
      : {};
  const status = body.status === "respondido" ? "respondido" : "pulou";
  const row = {
    user_id: user.id,
    status,
    perfil: txtOrNull(answers.perfil),
    como: txtOrNull(answers.como),
    dificuldade: txtOrNull(answers.dificuldade),
    frequencia: txtOrNull(answers.frequencia),
    hoje: txtOrNull(answers.hoje),
    recursos: strArray(answers.recursos),
    ack: answers.ack === true,
    answers,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("onboarding_respostas")
    .upsert(row, { onConflict: "user_id" });
  if (error) {
    return NextResponse.json({ error: "Não foi possível salvar as respostas." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, status });
}
