import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";

const txt = (v: unknown) => (typeof v === "string" ? v : "");

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    return NextResponse.json({ error: "Não foi possível carregar o perfil." }, { status: 500 });
  }

  const perfil = data
    ? {
        nome: txt(data.nome),
        cro: txt(data.cro),
        uf: txt(data.uf),
        especialidade: txt(data.especialidade),
        clinica: txt(data.clinica),
        endereco: txt(data.endereco),
        telefone: txt(data.telefone),
        logoDataUrl: txt(data.logo_data_url),
      }
    : null;

  return NextResponse.json({ perfil });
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

  const { error } = await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      nome: txt(body.nome),
      cro: txt(body.cro),
      uf: txt(body.uf),
      especialidade: txt(body.especialidade),
      clinica: txt(body.clinica),
      endereco: txt(body.endereco),
      telefone: txt(body.telefone),
      logo_data_url: txt(body.logoDataUrl),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  if (error) {
    return NextResponse.json({ error: "Não foi possível salvar o perfil." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
