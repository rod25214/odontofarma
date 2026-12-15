import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getOrigin, googleConfigured, STATE_COOKIE } from "@/lib/google-oauth";


export async function GET(req: NextRequest) {
  const origin = getOrigin(req);

  if (!googleConfigured()) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent("Login com Google não configurado no servidor.")}`, origin)
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizeUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  authorizeUrl.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "openid email profile");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("prompt", "select_account");

  const res = NextResponse.redirect(authorizeUrl);
  res.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: 600,
  });
  return res;
}
