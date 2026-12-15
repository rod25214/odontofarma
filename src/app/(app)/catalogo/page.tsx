"use client";

import { useEffect, useMemo, useState } from "react";
import { medicamentos, categorias } from "@/lib/medicamentos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pill, Search, ShieldCheck, BookOpen, ExternalLink } from "lucide-react";
import { migrateLegacyKey, scopedKey } from "@/lib/user-storage";

type ItemSalvo = {
  id: string;
  produto: string;
  substancia: string;
  apresentacao: string;
  laboratorio: string;
  tarja: string;
  url: string;
  salvoEm: string;
};

function savedKey() {
  migrateLegacyKey("catalogo-salvos");
  return scopedKey("catalogo-salvos");
}

function sugestoesKey() {
  migrateLegacyKey("catalogo-sugestoes");
  return scopedKey("catalogo-sugestoes");
}

function carregarSalvos(): ItemSalvo[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(savedKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function salvarSalvos(items: ItemSalvo[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(savedKey(), JSON.stringify(items));
}

export default function CatalogoPage() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<string>("Todas");
  const [termoAnvisa, setTermoAnvisa] = useState("");
  const [resultadosAnvisa, setResultadosAnvisa] = useState<Record<string, unknown>[]>([]);
  const [carregandoAnvisa, setCarregandoAnvisa] = useState(false);
  const [erroAnvisa, setErroAnvisa] = useState("");
  const [salvos, setSalvos] = useState<ItemSalvo[]>(() => carregarSalvos());

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(sugestoesKey())) return;
    let cancelado = false;
    async function carregarSugestoes() {
      const termos = ["amoxicilina", "dipirona", "paracetamol", "ibuprofeno", "lidocaína"];
      const itens: ItemSalvo[] = [];
      for (const termo of termos) {
        try {
          const res = await fetch(
            `https://precoremedio.com/v1/medicamentos?nome=${encodeURIComponent(termo)}&limit=1`
          );
          const data = await res.json();
          const r = Array.isArray(data?.resultados) ? data.resultados[0] : null;
          if (r) {
            itens.push({
              id: String(r.id_ggrem ?? `${termo}-${itens.length}`),
              produto: String(r.produto ?? ""),
              substancia: String(r.substancia ?? ""),
              apresentacao: String(r.apresentacao ?? ""),
              laboratorio: String(r.laboratorio ?? ""),
              tarja: String(r.tarja ?? ""),
              url: String(r.url ?? ""),
              salvoEm: new Date().toISOString(),
            });
          }
        } catch {
          // ignore
        }
      }
      if (cancelado) return;
      const atuais = carregarSalvos();
      const ids = new Set(atuais.map((i) => i.id));
      const novos = itens.filter((i) => !ids.has(i.id));
      const final = [...novos, ...atuais];
      salvarSalvos(final);
      setSalvos(final);
      window.localStorage.setItem(sugestoesKey(), "1");
    }
    carregarSugestoes();
    return () => {
      cancelado = true;
    };
  }, []);

  async function buscarAnvisa() {
    const termo = termoAnvisa.trim().toLowerCase();
    if (termo.length < 3) {
      setErroAnvisa("Digite pelo menos 3 caracteres.");
      return;
    }
    setCarregandoAnvisa(true);
    setErroAnvisa("");
    try {
      const res = await fetch(
        `https://precoremedio.com/v1/medicamentos?nome=${encodeURIComponent(termo)}&limit=30`
      );
      const data = await res.json();
      const filtrados = Array.isArray(data?.resultados) ? data.resultados : [];
      setResultadosAnvisa(filtrados);
      if (filtrados.length === 0) setErroAnvisa("Nenhum produto encontrado.");
    } catch {
      setErroAnvisa("Não foi possível carregar o catálogo externo.");
    } finally {
      setCarregandoAnvisa(false);
    }
  }

  function salvarItem(r: Record<string, unknown>) {
    const id = String(r.id_ggrem ?? r.produto ?? "");
    if (salvos.some((s) => s.id === id)) return;
    const novo: ItemSalvo = {
      id,
      produto: String(r.produto ?? ""),
      substancia: String(r.substancia ?? ""),
      apresentacao: String(r.apresentacao ?? ""),
      laboratorio: String(r.laboratorio ?? ""),
      tarja: String(r.tarja ?? ""),
      url: String(r.url ?? ""),
      salvoEm: new Date().toISOString(),
    };
    const next = [novo, ...salvos];
    setSalvos(next);
    salvarSalvos(next);
  }

  function removerSalvo(id: string) {
    const next = salvos.filter((s) => s.id !== id);
    setSalvos(next);
    salvarSalvos(next);
  }

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return medicamentos.filter((m) => {
      const okCategoria = categoria === "Todas" || m.categoria === categoria;
      const okBusca =
        !termo ||
        m.nome.toLowerCase().includes(termo) ||
        m.principioAtivo.toLowerCase().includes(termo) ||
        m.indicacao.toLowerCase().includes(termo);
      return okCategoria && okBusca;
    });
  }, [busca, categoria]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Catálogo de medicamentos</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
            Informações de referência baseadas em bulas oficiais. Valide com fontes oficiais antes de prescrever.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Última atualização do catálogo: 24/11/2026. Links de bula abrem o Bulário Eletrônico da ANVISA.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit">{filtrados.length} medicamentos</Badge>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, princípio ativo ou indicação"
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={categoria === "Todas" ? "default" : "outline"}
              onClick={() => setCategoria("Todas")}
            >
              Todas
            </Button>
            {categorias.map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                variant={categoria === cat ? "default" : "outline"}
                onClick={() => setCategoria(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {salvos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Medicamentos salvos (aparecem primeiro)</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col divide-y divide-border/60">
            {salvos.map((s) => (
              <div key={s.id} className="flex flex-col gap-1 p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold">{s.produto}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.substancia} · {s.apresentacao}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.laboratorio} · {s.tarja}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Referência <ExternalLink className="size-3" />
                    </a>
                  )}
                  <a
                    href={`https://consultas.anvisa.gov.br/#/bulario/q/?nomeProduto=${encodeURIComponent(s.produto)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Bula <ExternalLink className="size-3" />
                  </a>
                  <Button size="sm" variant="outline" onClick={() => removerSalvo(s.id)}>
                    Remover
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {filtrados.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <BookOpen className="mx-auto mb-3 size-9 text-muted-foreground" />
            <p className="font-semibold">Nenhum medicamento encontrado</p>
            <p className="mt-1 text-sm text-muted-foreground">Ajuste a busca ou os filtros selecionados.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filtrados.map((m) => (
            <Card key={m.id} className="flex flex-col">
              <CardHeader className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Pill className="size-4" />
                    </span>
                    <CardTitle className="truncate text-base">{m.nome}</CardTitle>
                  </div>
                  <div className="flex shrink-0 flex-wrap justify-end gap-1">
                    {m.validado && (
                      <Badge variant="secondary" className="gap-1">
                        <ShieldCheck className="size-3" />
                        Referência
                      </Badge>
                    )}
                    <Badge variant="outline">{m.categoria}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3 text-sm">
                <InfoRow label="Princípio ativo" value={m.principioAtivo} />
                <InfoRow label="Indicação" value={m.indicacao} />
                <InfoRow
                  label="Dose"
                  value={`${m.doseMgKgPorDose.min}-${m.doseMgKgPorDose.max} mg/kg/dose · máx. ${m.doseMaxMgKgPorDia} mg/kg/dia${
                    m.doseMaxMgPorDia ? ` · máx. absoluto ${m.doseMaxMgPorDia} mg/dia` : ""
                  }`}
                />
                <InfoRow label="Frequência" value={`${m.frequenciaPorDia.min}-${m.frequenciaPorDia.max} doses/dia`} />
                <InfoRow
                  label="Apresentações"
                  value={m.apresentacoes.map((a) => a.nome + (a.observacao ? ` (${a.observacao})` : "")).join("; ")}
                />
                <InfoRow label="Contraindicações" value={m.contraindicacoes.join("; ")} />
                {m.observacoes.length > 0 && <InfoRow label="Observações" value={m.observacoes.join(" ")} />}
                <p className="mt-auto pt-2 text-xs text-muted-foreground">{m.referencia}</p>
                {m.bulaUrl && (
                  <a
                    href={m.bulaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Ver bula oficial <ExternalLink className="size-3" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="size-4" />
            Produtos registrados na ANVISA (busca externa)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">
            Busca leve em API pública de medicamentos (CMED/ANVISA). Exibe produto, substância, apresentação, tarja e link de referência. Não inclui posologia pediátrica.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={termoAnvisa}
              onChange={(e) => setTermoAnvisa(e.target.value)}
              placeholder="Buscar produto (ex.: amoxicilina, lidocaína)"
              onKeyDown={(e) => e.key === "Enter" && buscarAnvisa()}
            />
            <Button onClick={buscarAnvisa} disabled={carregandoAnvisa} className="sm:w-32">
              {carregandoAnvisa ? "Carregando..." : "Buscar"}
            </Button>
          </div>
          {erroAnvisa && <p className="text-sm text-destructive">{erroAnvisa}</p>}
          {resultadosAnvisa.length > 0 && (
            <div className="flex flex-col divide-y divide-border/60 rounded-2xl border border-border/70">
              {resultadosAnvisa.map((r, i: number) => (
                <div key={i} className="flex flex-col gap-1 p-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold">{String(r.produto ?? "")}</p>
                    <p className="text-xs text-muted-foreground">
                      {String(r.substancia ?? "")} · {String(r.apresentacao ?? "")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {String(r.laboratorio ?? "")} · {String(r.tarja ?? "")}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {typeof r.url === "string" && (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        Referência <ExternalLink className="size-3" />
                      </a>
                    )}
                    <a
                      href={`https://consultas.anvisa.gov.br/#/bulario/q/?nomeProduto=${encodeURIComponent(String(r.produto ?? ""))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Bula <ExternalLink className="size-3" />
                    </a>
                    <Button
                      size="sm"
                      variant={salvos.some((s) => s.id === String(r.id_ggrem ?? r.produto)) ? "secondary" : "outline"}
                      onClick={() => salvarItem(r)}
                      disabled={salvos.some((s) => s.id === String(r.id_ggrem ?? r.produto))}
                    >
                      {salvos.some((s) => s.id === String(r.id_ggrem ?? r.produto)) ? "Salvo" : "Salvar"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="leading-relaxed">
      <span className="font-semibold text-foreground">{label}: </span>
      <span className="text-muted-foreground">{value}</span>
    </p>
  );
}
