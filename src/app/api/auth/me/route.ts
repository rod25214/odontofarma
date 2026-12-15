import { NextRequest, NextResponse } from "next/server";
import { googleConfigured } from "@/lib/google-oauth";
import { verifySessionToken, sessionCookieName } from "@/lib/session";


export async function GET(req: NextRequest) {
  const token = req.cookies.get(sessionCookieName)?.value;
  const user = verifySessionToken(token);
  return NextResponse.json(
    { user, configured: googleConfigured() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
