"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { medicamentos } from "@/lib/medicamentos";
import { calcularDose } from "@/lib/calculos";
import { toast } from "sonner";
import { Send, RotateCcw, ChevronRight } from "lucide-react";

type Caso = {
  id: string;
  titulo: string;
  medicamentoId: string;
  apresentacaoId: string;
  crianca: { nome: string; idadeMeses: number; pesoKg: number };
  doseMgKg: number;
  dosesPorDia: number;
  duracaoDias: number;
  pergunta: string;
  respostaMg: number;
  respostaMl: number;
};

const casos: Caso[] = [
  {
    id: "caso-1",
    titulo: "Caso 1 - Febre",
    medicamentoId: "paracetamol",
    apresentacaoId: "paracetamol-gotas",
    crianca: { nome: "Ana", idadeMeses: 24, pesoKg: 10 },
    doseMgKg: 15,
    dosesPorDia: 4,
    duracaoDias: 3,
    pergunta: "Ana tem 24 meses e pesa 10 kg. Use paracetamol gotas 200 mg/mL, 15 mg/kg/dose, 4x/dia. Qual a dose em mg por administração?",
    respostaMg: 150,
    respostaMl: 0.75,
  },
  {
    id: "caso-2",
    titulo: "Caso 2 - Dor",
    medicamentoId: "ibuprofeno",
    apresentacaoId: "ibuprofeno-susp",
    crianca: { nome: "Bruno", idadeMeses: 36, pesoKg: 12 },
    doseMgKg: 10,
    dosesPorDia: 3,
    duracaoDias: 2,
    pergunta: "Bruno tem 36 meses e pesa 12 kg. Use ibuprofeno suspensão 20 mg/mL, 10 mg/kg/dose, 3x/dia. Qual a dose em mg por administração?",
    respostaMg: 120,
    respostaMl: 6,
  },
  {
    id: "caso-3",
    titulo: "Caso 3 - Infecção",
    medicamentoId: "amoxicilina",
    apresentacaoId: "amox-250",
    crianca: { nome: "Carla", idadeMeses: 48, pesoKg: 8 },
    doseMgKg: 25,
    dosesPorDia: 2,
    duracaoDias: 5,
    pergunta: "Carla tem 48 meses e pesa 8 kg. Use amoxicilina suspensão 50 mg/mL, 25 mg/kg/dose, 2x/dia. Qual a dose em mg por administração?",
    respostaMg: 200,
    respostaMl: 4,
  },
];

function Chip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary transition hover:bg-primary/25"
    >
      {label}
    </button>
  );
}

export default function EstudoPage() {
  const [casoIndex, setCasoIndex] = useState(0);
  const [etapa, setEtapa] = useState<"mg" | "ml" | "feedback">("mg");
  const [resposta, setResposta] = useState("");
  const [acertouMg, setAcertouMg] = useState<boolean | null>(null);
  const [acertouMl, setAcertouMl] = useState<boolean | null>(null);
  const [mostrarDica, setMostrarDica] = useState(false);

  const caso = casos[casoIndex];
  const med = useMemo(() => medicamentos.find((m) => m.id === caso.medicamentoId), [caso]);
  const ap = useMemo(() => med?.apresentacoes.find((a) => a.id === caso.apresentacaoId), [med, caso]);

  function verificar() {
    const valor = Number(resposta.replace(",", "."));
    if (Number.isNaN(valor)) {
      toast.error("Digite um número válido.");
      return;
    }
    if (etapa === "mg") {
      const ok = Math.abs(valor - caso.respostaMg) < 0.01;
      setAcertouMg(ok);
      if (ok) {
        toast.success("Correto! Agora calcule os mL.");
        setResposta("");
        setEtapa("ml");
      } else {
        toast.error("Tente novamente. Dica: peso x dose mg/kg.");
        setMostrarDica(true);
      }
      return;
    }
    if (etapa === "ml") {
      const ok = Math.abs(valor - caso.respostaMl) < 0.01;
      setAcertouMl(ok);
      if (ok) {
        toast.success("Excelente! Caso concluído.");
        setEtapa("feedback");
      } else {
        toast.error("Revise: mg por dose ÷ concentração mg/mL.");
        setMostrarDica(true);
      }
    }
  }

  function proximoCaso() {
    if (casoIndex < casos.length - 1) {
      setCasoIndex((i) => i + 1);
      resetarEtapa();
    } else {
      toast.success("Você concluiu todos os casos!");
    }
  }

  function resetarEtapa() {
    setEtapa("mg");
    setResposta("");
    setAcertouMg(null);
    setAcertouMl(null);
    setMostrarDica(false);
  }

  function reiniciar() {
    setCasoIndex(0);
    resetarEtapa();
  }

  const resultado = useMemo(() => {
    try {
      return calcularDose({
        medicamento: med!,
        apresentacaoId: caso.apresentacaoId,
        pesoKg: caso.crianca.pesoKg,
        doseMgKg: caso.doseMgKg,
        dosesPorDia: caso.dosesPorDia,
        duracaoDias: caso.duracaoDias,
      });
    } catch {
      return null;
    }
  }, [med, caso]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Estudo interativo</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Resolva casos clínicos em um simulador de celular, com dados clicáveis e feedback imediato.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{casoIndex + 1}/{casos.length}</Badge>
          <Button variant="outline" size="sm" onClick={reiniciar}>
            <RotateCcw data-icon="inline-start" />
            Reiniciar
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <div className="mx-auto w-full max-w-sm">
          <div className="rounded-[2.75rem] border-8 border-zinc-800 bg-zinc-900 p-3 shadow-2xl">
            <div className="mb-2 flex justify-center">
              <div className="h-5 w-24 rounded-full bg-zinc-800" />
            </div>
            <div className="flex h-[520px] flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b from-slate-100 to-slate-200 text-slate-900 sm:h-[640px]">
              <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
                <div>
                  <p className="text-sm font-bold">OdontoFarma Study</p>
                  <p className="text-[11px] opacity-80">Caso clínico interativo</p>
                </div>
                <Badge variant="secondary" className="bg-white/20 text-white">
                  {caso.titulo}
                </Badge>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm shadow-sm">
                  <p className="mb-2 font-semibold">Caso</p>
                  <p className="leading-relaxed">
                    <Chip label={caso.crianca.nome} onClick={() => toast.info(`Paciente: ${caso.crianca.nome}`)} /> tem{" "}
                    <Chip label={`${caso.crianca.idadeMeses} meses`} onClick={() => toast.info("Idade em meses")} /> e pesa{" "}
                    <Chip label={`${caso.crianca.pesoKg} kg`} onClick={() => toast.info("Peso corporal")} />. Medicamento:{" "}
                    <Chip label={med?.nome ?? ""} onClick={() => toast.info(med?.nome)} /> (
                    <Chip label={ap?.nome ?? ""} onClick={() => toast.info(ap?.nome)} />, {ap?.concentracaoMgMl} {ap?.unidade}).
                  </p>
                </div>

                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-primary/10 px-4 py-3 text-sm">
                  <p className="font-semibold text-primary">Pergunta</p>
                  <p className="mt-1 leading-relaxed">{caso.pergunta}</p>
                  {mostrarDica && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Dica: mg/dose = peso (kg) × dose (mg/kg). mL/dose = mg/dose ÷ concentração (mg/mL).
                    </p>
                  )}
                </div>

                {acertouMg === true && (
                  <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-emerald-500 px-4 py-2 text-sm text-white">
                    {caso.respostaMg} mg
                  </div>
                )}
                {acertouMg === false && (
                  <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-red-500 px-4 py-2 text-sm text-white">
                    {resposta} mg
                  </div>
                )}

                {etapa === "ml" && (
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-primary/10 px-4 py-3 text-sm">
                    <p className="font-semibold text-primary">Agora calcule os mL por dose</p>
                  </div>
                )}

                {acertouMl === true && (
                  <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-emerald-500 px-4 py-2 text-sm text-white">
                    {caso.respostaMl} mL
                  </div>
                )}
                {acertouMl === false && etapa !== "feedback" && (
                  <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-red-500 px-4 py-2 text-sm text-white">
                    {resposta} mL
                  </div>
                )}

                {etapa === "feedback" && (
                  <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-emerald-100 px-4 py-3 text-sm text-emerald-900">
                    <p className="font-semibold">Caso concluído</p>
                    <p className="mt-1">
                      Dose: {caso.respostaMg} mg/dose · {caso.respostaMl} mL/dose · {caso.dosesPorDia}x/dia · {caso.duracaoDias} dias.
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-300 bg-white/80 p-3 backdrop-blur">
                {etapa !== "feedback" ? (
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={resposta}
                      onChange={(e) => setResposta(e.target.value)}
                      placeholder={etapa === "mg" ? "Digite mg..." : "Digite mL..."}
                      className="h-10"
                      onKeyDown={(e) => e.key === "Enter" && verificar()}
                    />
                    <Button size="sm" className="h-10 px-3" onClick={verificar}>
                      <Send className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <Button className="h-10 w-full" onClick={proximoCaso}>
                    Próximo caso <ChevronRight className="ml-1 size-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Desenho do cálculo</CardTitle>
            </CardHeader>
            <CardContent>
              <svg viewBox="0 0 260 180" className="w-full">
                <rect x="30" y="40" width="70" height="100" rx="12" fill="currentColor" opacity="0.12" />
                <rect x="45" y="60" width="40" height="60" rx="8" fill="hsl(var(--primary))" opacity="0.85" />
                <text x="65" y="95" textAnchor="middle" fontSize="12" fill="white">
                  {ap?.concentracaoMgMl} mg/mL
                </text>
                <text x="65" y="160" textAnchor="middle" fontSize="11" fill="currentColor">
                  Frasco
                </text>

                <rect x="150" y="55" width="18" height="70" rx="9" fill="currentColor" opacity="0.2" />
                <rect
                  x="150"
                  y={125 - Math.min(70, (caso.respostaMl / 10) * 70)}
                  width="18"
                  height={Math.min(70, (caso.respostaMl / 10) * 70)}
                  rx="9"
                  fill="hsl(var(--primary))"
                />
                <text x="159" y="160" textAnchor="middle" fontSize="11" fill="currentColor">
                  Seringa
                </text>
                <text x="159" y="45" textAnchor="middle" fontSize="11" fill="currentColor">
                  {caso.respostaMl} mL
                </text>
              </svg>
              <p className="mt-2 text-xs text-muted-foreground">
                A seringa mostra o volume final por dose. Toque nos dados destacados para revisar informações do caso.
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base">Resultado de referência</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
              <p>mg/dose: <strong>{resultado?.mgPorDose} mg</strong></p>
              <p>mL/dose: <strong>{resultado?.mlPorDose} mL</strong></p>
              <p>mg/dia: <strong>{resultado?.mgPorDia} mg</strong></p>
              <p>Total: <strong>{resultado?.mgTotal} mg / {resultado?.mlTotal} mL</strong></p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Progresso</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              {casos.map((c, i) => (
                <div
                  key={c.id}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                    i === casoIndex ? "bg-primary text-primary-foreground" : i < casoIndex ? "bg-emerald-500/20 text-emerald-300" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}