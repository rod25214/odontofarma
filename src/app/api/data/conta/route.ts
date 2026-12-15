import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";
import { sessionCookieName } from "@/lib/session";

const TABELAS_DO_USUARIO = [
  "profiles",
  "pacientes",
  "calculos",
  "catalogo_salvos",
  "catalogo_meta",
  "onboarding_respostas",
  "aceites",
] as const;

/** Tabela ainda não criada no Supabase: nada para apagar nela. */
function tabelaFaltando(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST205" || /could not find the table/i.test(error.message ?? "");
}

/**
 * Exclui para sempre todos os dados do usuário logado no Supabase e
 * encerra a sessão. Não apaga a conta do Google: só os dados do app.
 */
export async function DELETE(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  let falhas = 0;
  for (const tabela of TABELAS_DO_USUARIO) {
    const { error } = await supabase.from(tabela).delete().eq("user_id", user.id);
    // Tabela que ainda não foi criada não bloqueia a exclusão das outras.
    if (error && !tabelaFaltando(error)) falhas += 1;
  }
  if (falhas > 0) {
    return NextResponse.json(
      { error: "Não foi possível excluir tudo. Tente de novo." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
