import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, sessionCookieName, type SessionUser } from "./session";

export function getServiceSupabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getUserFromRequest(req: NextRequest): SessionUser | null {
  return verifySessionToken(req.cookies.get(sessionCookieName)?.value);
}

export function unauthorized() {
  return NextResponse.json({ error: "Entre com sua conta Google para acessar seus dados." }, { status: 401 });
}

export function notConfigured() {
  return NextResponse.json({ error: "Armazenamento no Supabase não configurado no servidor." }, { status: 503 });
}
