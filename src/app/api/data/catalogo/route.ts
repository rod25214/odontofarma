import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase, getUserFromRequest, notConfigured, unauthorized } from "@/lib/supabase-admin";

interface SalvoRow {
  item_id: string;
  produto: string | null;
  substancia: string | null;
  apresentacao: string | null;
  laboratorio: string | null;
  tarja: string | null;
  url: string | null;
  salvo_em: string | null;
}

const txt = (v: unknown) => (typeof v === "string" ? v : "");

export async function GET(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  const [{ data: rows, error: errRows }, { data: meta, error: errMeta }] = await Promise.all([
    supabase
      .from("catalogo_salvos")
      .select("item_id, produto, substancia, apresentacao, laboratorio, tarja, url, salvo_em")
      .eq("user_id", user.id)
      .order("salvo_em", { ascending: false }),
    supabase.from("catalogo_meta").select("sugestoes_em").eq("user_id", user.id).maybeSingle(),
  ]);
  if (errRows) {
    return NextResponse.json({ error: "Não foi possível carregar os medicamentos salvos." }, { status: 500 });
  }

  const salvos = (rows ?? []).map((r) => {
    const row = r as SalvoRow;
    return {
      id: String(row.item_id),
      produto: txt(row.produto),
      substancia: txt(row.substancia),
      apresentacao: txt(row.apresentacao),
      laboratorio: txt(row.laboratorio),
      tarja: txt(row.tarja),
      url: txt(row.url),
      salvoEm: row.salvo_em ?? "",
    };
  });

  return NextResponse.json({
    salvos,
    sugestoesCarregadas: Boolean(!errMeta && meta?.sugestoes_em),
  });
}

export async function PUT(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return unauthorized();
  const supabase = getServiceSupabase();
  if (!supabase) return notConfigured();

  let body: { salvos?: unknown; sugestoesCarregadas?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const lista = Array.isArray(body.salvos) ? body.salvos : [];
  const rows = lista
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => ({
      user_id: user.id,
      item_id: txt(item.id),
      produto: txt(item.produto),
      substancia: txt(item.substancia),
      apresentacao: txt(item.apresentacao),
      laboratorio: txt(item.laboratorio),
      tarja: txt(item.tarja),
      url: txt(item.url),
      salvo_em: txt(item.salvoEm) || new Date().toISOString(),
    }))
    .filter((row) => row.item_id.length > 0);

  const { error: errDel } = await supabase
    .from("catalogo_salvos")
    .delete()
    .eq("user_id", user.id);
  if (errDel) {
    return NextResponse.json({ error: "Não foi possível salvar os medicamentos." }, { status: 500 });
  }

  if (rows.length > 0) {
    const { error: errIns } = await supabase.from("catalogo_salvos").insert(rows);
    if (errIns) {
      return NextResponse.json({ error: "Não foi possível salvar os medicamentos." }, { status: 500 });
    }
  }

  if (body.sugestoesCarregadas === true) {
    const { error: errMeta } = await supabase
      .from("catalogo_meta")
      .upsert({ user_id: user.id, sugestoes_em: new Date().toISOString() }, { onConflict: "user_id" });
    if (errMeta) {
      return NextResponse.json({ error: "Não foi possível atualizar o catálogo." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
