import { NextRequest, NextResponse } from "next/server";
import { getOrigin, googleConfigured, STATE_COOKIE } from "@/lib/google-oauth";
import {
  createSessionToken,
  sessionCookieName,
  sessionMaxAge,
} from "@/lib/session";


function fail(origin: string, message: string) {
  const res = NextResponse.redirect(
    new URL(`/login?error=${encodeURIComponent(message)}`, origin)
  );
  res.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET(req: NextRequest) {
  const origin = getOrigin(req);
  const params = req.nextUrl.searchParams;
  const error = params.get("error");
  const code = params.get("code");
  const state = params.get("state");
  const stateCookie = req.cookies.get(STATE_COOKIE)?.value;

  if (error) return fail(origin, "Login com o Google foi cancelado.");
  if (!googleConfigured()) return fail(origin, "Login com Google não configurado no servidor.");
  if (!code || !state || !stateCookie || state !== stateCookie) {
    return fail(origin, "Sessão de login inválida. Tente novamente.");
  }

  const redirectUri = `${origin}/api/auth/google/callback`;

  let accessToken: string | undefined;
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return fail(origin, "Não foi possível validar o login com o Google.");
    }
    accessToken = tokenData.access_token;
  } catch {
    return fail(origin, "Não foi possível conectar ao Google. Tente novamente.");
  }

  let profile: { sub?: string; email?: string; name?: string; picture?: string };
  try {
    const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!infoRes.ok) return fail(origin, "Não foi possível ler seu perfil do Google.");
    profile = await infoRes.json();
  } catch {
    return fail(origin, "Não foi possível ler seu perfil do Google.");
  }

  if (!profile.sub || !profile.email) {
    return fail(origin, "Sua conta Google não retornou um e-mail.");
  }

  const token = createSessionToken({
    id: profile.sub,
    email: profile.email,
    name: profile.name ?? "",
    picture: profile.picture ?? null,
  });

  const res = NextResponse.redirect(new URL("/", origin));
  res.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
  res.cookies.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: sessionMaxAge,
  });
  // ID público usado só para separar os dados salvos no navegador por perfil.
  res.cookies.set("of_uid", encodeURIComponent(String(profile.sub)), {
    httpOnly: false,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: sessionMaxAge,
  });
  return res;
}
