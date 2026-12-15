import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";

type AceiteInfo = { versao: string; aceitoEm: string | null };
type Aceites = Record<"privacidade" | "termos" | "cookies", AceiteInfo>;

const txt = (v: unknown) => (typeof v === "string" ? v : "");
const txtOrNull = (v: unknown): string | null =>
  typeof v === "string" && v.length > 0 ? v : null;

function info(v: unknown): AceiteInfo {
  if (!v || typeof v !== "object" || Array.isArray(v)) return { versao: "", aceitoEm: null };
  const o = v as Record<string, unknown>;
  return { versao: txt(o.versao), aceitoEm: txtOrNull(o.aceitoEm) };
}

/** Tabela ainda não criada no Supabase. */
function tabelaFaltando(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST205" || /could not find the table/i.test(error.message ?? "");
}

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const { data, error } = await supabase
    .from("aceites")
    .select(
      "privacidade_versao, privacidade_aceita_em, termos_versao, termos_aceito_em, cookies_versao, cookies_aceito_em, origem, created_at, updated_at"
    )
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) {
    if (tabelaFaltando(error)) {
      // Sem a tabela, o cliente usa a reserva do aparelho e tenta de novo depois.
      return NextResponse.json({ aceites: null, indisponivel: true });
    }
    return NextResponse.json({ error: "Não foi possível carregar os aceites." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ aceites: null });

  return NextResponse.json({
    aceites: {
      privacidade: { versao: data.privacidade_versao ?? "", aceitoEm: data.privacidade_aceita_em ?? null },
      termos: { versao: data.termos_versao ?? "", aceitoEm: data.termos_aceito_em ?? null },
      cookies: { versao: data.cookies_versao ?? "", aceitoEm: data.cookies_aceito_em ?? null },
    } satisfies Aceites,
    origem: data.origem ?? "app",
    createdAt: data.created_at ?? null,
    updatedAt: data.updated_at ?? null,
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

  const aceitesRaw =
    body.aceites && typeof body.aceites === "object" && !Array.isArray(body.aceites)
      ? (body.aceites as Record<string, unknown>)
      : {};
  const privacidade = info(aceitesRaw.privacidade);
  const termos = info(aceitesRaw.termos);
  const cookies = info(aceitesRaw.cookies);
  const agora = new Date().toISOString();
  const row = {
    user_id: user.id,
    privacidade_versao: privacidade.versao,
    privacidade_aceita_em: privacidade.aceitoEm ?? agora,
    termos_versao: termos.versao,
    termos_aceito_em: termos.aceitoEm ?? agora,
    cookies_versao: cookies.versao,
    cookies_aceito_em: cookies.aceitoEm ?? agora,
    origem: typeof body.origem === "string" && body.origem ? body.origem : "app",
    updated_at: agora,
  };

  const { error } = await supabase.from("aceites").upsert(row, { onConflict: "user_id" });
  if (error) {
    return NextResponse.json(
      tabelaFaltando(error)
        ? { error: "Aceite salvo só neste aparelho por enquanto.", indisponivel: true }
        : { error: "Não foi possível salvar o aceite." },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true });
}
