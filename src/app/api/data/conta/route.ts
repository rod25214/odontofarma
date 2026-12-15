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

/**
 * Exclui para sempre todos os dados do usuário logado no Supabase e
 * encerra a sessão. Não apaga a conta do Google: só os dados do app.
 */
export async function DELETE(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  for (const tabela of TABELAS_DO_USUARIO) {
    const { error } = await supabase.from(tabela).delete().eq("user_id", user.id);
    if (error) {
      return NextResponse.json(
        { error: "Não foi possível excluir a conta. Tente de novo." },
        { status: 500 }
      );
    }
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
