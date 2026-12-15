"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calculator,
  Pill,
  History,
  Activity,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  Stethoscope,
} from "lucide-react";
import {
  getCalculosSnapshot,
  getCalculosServerSnapshot,
  subscribeStorage,
} from "@/lib/storage";
import type { CalculoSalvo } from "@/lib/types";
import { medicamentos } from "@/lib/medicamentos";

export default function DashboardPage() {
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

  const stats = useMemo(() => {
    const nomesCalculo = new Set(calculos.map((c) => c.crianca.nome.trim().toLowerCase()).filter(Boolean));
    return {
      calculos: calculos.length,
      pacientes: nomesCalculo.size,
      medicamentos: medicamentos.length,
    };
  }, [calculos]);

  const recentes = calculos.slice(0, 6);

  const maisConsultados = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of calculos) {
      const nome = medicamentos.find((m) => m.id === c.medicamentoId)?.nome ?? c.medicamentoId;
      counts.set(nome, (counts.get(nome) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([nome, count]) => ({ nome, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [calculos]);

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-primary-foreground/75">OdontoFarma</p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Painel clínico</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
              Cálculos, pacientes e atalhos para uma rotina odontopediátrica mais segura.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button render={<Link href="/calculadora" />} nativeButton={false} className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
              <Calculator data-icon="inline-start" />
              Nova calculadora
            </Button>
            <Button render={<Link href="/catalogo" />} nativeButton={false} variant="secondary" className="bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25">
              <Pill data-icon="inline-start" />
              Catálogo
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Cálculos realizados", value: stats.calculos, description: "salvos neste navegador", icon: Activity },
          { title: "Medicamentos", value: stats.medicamentos, description: "no catálogo de referência", icon: Pill },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{item.title}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight">{item.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="surface-hover">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Últimos cálculos</CardTitle>
            <Badge variant="secondary">{recentes.length}</Badge>
          </CardHeader>
          <CardContent>
            {recentes.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border p-8 text-center">
                <Stethoscope className="mb-3 size-8 text-muted-foreground" />
                <p className="text-sm font-medium">Nenhum cálculo salvo ainda</p>
                <p className="mt-1 text-xs text-muted-foreground">Use a calculadora para começar.</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {recentes.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-muted/30 p-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{c.crianca.nome || "Paciente"}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {medicamentos.find((m) => m.id === c.medicamentoId)?.nome ?? c.medicamentoId} ·{" "}
                        {c.resultado.mgPorDose} mg/dose
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{c.criadoEm}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="surface-hover">
          <CardHeader>
            <CardTitle>Medicamentos mais consultados</CardTitle>
          </CardHeader>
          <CardContent>
            {maisConsultados.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados suficientes.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {maisConsultados.map((m, index) => (
                  <li key={m.nome} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium">{m.nome}</span>
                    </div>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                      {m.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="surface-hover lg:col-span-2">
          <CardHeader>
            <CardTitle>Atalhos rápidos</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {[
              { href: "/calculadora", label: "Nova calculadora", icon: Calculator },
              { href: "/catalogo", label: "Consultar catálogo", icon: Pill },
              { href: "/historico", label: "Ver histórico", icon: History },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.href}
                  render={<Link href={item.href} />}
                  nativeButton={false}
                  variant="outline"
                  className="h-auto justify-start gap-3 rounded-2xl px-4 py-3"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon data-icon="inline-start" />
                  </span>
                  <span className="flex-1 text-left">{item.label}</span>
                  <ArrowRight data-icon="inline-end" className="text-muted-foreground" />
                </Button>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-amber-900/40 bg-amber-950/30">
          <CardContent className="flex gap-3 p-5">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-300" />
            <div className="text-sm text-amber-200">
              <p className="font-semibold">Aviso de segurança</p>
              <p className="mt-1 leading-relaxed">
                Dados farmacológicos são de referência educacional. Não utilize doses não validadas para
                prescrições reais.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
