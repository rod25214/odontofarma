"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getCalculosSnapshot,
  getCalculosServerSnapshot,
  subscribeStorage,
  removeCalculo,
} from "@/lib/storage";
import type { CalculoSalvo } from "@/lib/types";
import { medicamentos } from "@/lib/medicamentos";
import { Trash2, Eye, History as HistoryIcon, Search } from "lucide-react";

export default function HistoricoPage() {
  const [busca, setBusca] = useState("");
  const [data, setData] = useState("");

  const calculosRaw = useSyncExternalStore(
    subscribeStorage,
    getCalculosSnapshot,
    getCalculosServerSnapshot
  );
  const calculos = useMemo<CalculoSalvo[]>(() => {
    if (!calculosRaw) return [];
    try {
      const parsed = JSON.parse(calculosRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [calculosRaw]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return calculos.filter((c) => {
      const nomeMed = medicamentos.find((m) => m.id === c.medicamentoId)?.nome ?? c.medicamentoId;
      const okBusca =
        !termo ||
        c.crianca.nome.toLowerCase().includes(termo) ||
        nomeMed.toLowerCase().includes(termo);
      const okData = !data || c.criadoEm === formatarData(data);
      return okBusca && okData;
    });
  }, [calculos, busca, data]);

  function formatarData(iso: string) {
    const [y, m, d] = iso.split("-");
    if (!y || !m || !d) return iso;
    return `${d}/${m}/${y}`;
  }

  function remover(id: string) {
    removeCalculo(id);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Histórico</h2>
          <p className="mt-1 text-sm text-muted-foreground">Consulte cálculos anteriores salvos neste navegador.</p>
        </div>
        <Badge variant="secondary">{filtrados.length} registros</Badge>
      </div>

      <Card className="surface-hover">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por paciente ou medicamento"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9"
            />
          </div>
          <Input type="date" value={data} onChange={(e) => setData(e.target.value)} className="md:w-48" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cálculos salvos</CardTitle>
        </CardHeader>
        <CardContent>
          {filtrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border p-10 text-center">
              <HistoryIcon className="mb-3 size-9 text-muted-foreground" />
              <p className="font-semibold">Nenhum cálculo encontrado</p>
              <p className="mt-1 text-sm text-muted-foreground">Realize cálculos na calculadora para preencher o histórico.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {filtrados.map((h) => {
                const nomeMed = medicamentos.find((m) => m.id === h.medicamentoId)?.nome ?? h.medicamentoId;
                return (
                  <li
                    key={h.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{h.crianca.nome || "Paciente"}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {nomeMed} · {h.resultado.mgPorDose} mg/dose · {h.resultado.mlPorDose} mL/dose · {h.criadoEm}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Dialog>
                        <DialogTrigger render={<Button variant="outline" size="sm" />}>
                          <Eye data-icon="inline-start" />
                          Ver
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Detalhes do cálculo</DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-2 text-sm sm:grid-cols-2">
                            <Detail label="Paciente" value={h.crianca.nome || "—"} />
                            <Detail label="Idade" value={`${h.crianca.idadeMeses} meses`} />
                            <Detail label="Peso" value={`${h.crianca.pesoKg} kg`} />
                            <Detail label="Medicamento" value={nomeMed} />
                            <Detail label="Dose" value={`${h.doseMgKg} mg/kg`} />
                            <Detail label="Frequência" value={`${h.dosesPorDia}x/dia`} />
                            <Detail label="Duração" value={`${h.duracaoDias} dia(s)`} />
                            <Detail label="mg/dose" value={`${h.resultado.mgPorDose} mg`} />
                            <Detail label="mL/dose" value={`${h.resultado.mlPorDose} mL`} />
                            <Detail label="Total" value={`${h.resultado.mgTotal} mg / ${h.resultado.mlTotal} mL`} />
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button variant="ghost" size="icon" aria-label="Excluir cálculo" onClick={() => remover(h.id)}>
                        <Trash2 data-icon="inline-start" className="text-destructive" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <p className="rounded-xl bg-muted/40 px-3 py-2">
      <span className="font-semibold">{label}: </span>
      <span className="text-muted-foreground">{value}</span>
    </p>
  );
}
