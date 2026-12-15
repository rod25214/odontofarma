"use client";

import { useEffect, useMemo, useState } from "react";
import { medicamentos } from "@/lib/medicamentos";
import { calcularDose, calcularLimiteAnestesico } from "@/lib/calculos";
import type { LimiteAnestesico } from "@/lib/calculos";
import type { Medicamento, ResultadoCalculo } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  RotateCcw,
  Save,
  Calculator as CalculatorIcon,
  AlertTriangle,
  CheckCircle2,
  Copy,
  UserPlus,
  Trash2,
  FileText,
  Printer,
  Syringe,
  TrendingUp,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  saveCalculo,
  makeCalculoId,
  loadPacientes,
  savePaciente,
  removePaciente,
  subscribeStorage,
  type PacienteSalvo,
} from "@/lib/storage";

export default function CalculadoraPage() {
  const [nome, setNome] = useState("");
  const [idadeValor, setIdadeValor] = useState("");
  const [idadeUnidade, setIdadeUnidade] = useState<"meses" | "anos">("meses");
  const idadeMeses = idadeUnidade === "anos" ? (Number(idadeValor) || 0) * 12 : (Number(idadeValor) || 0);
  const [peso, setPeso] = useState("");
  const [medId, setMedId] = useState("");
  const [apId, setApId] = useState("");
  const [doseMgKg, setDoseMgKg] = useState("");
  const [dosesPorDia, setDosesPorDia] = useState("");
  const [duracao, setDuracao] = useState("");
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);
  const [erros, setErros] = useState<string[]>([]);
  const [modo, setModo] = useState<"medicamento" | "anestesico">("medicamento");
  const [tubetesProcedimento, setTubetesProcedimento] = useState("");
  const [pacientes, setPacientes] = useState<PacienteSalvo[]>([]);
  const [pacienteSel, setPacienteSel] = useState("");
  const [orientacaoAberta, setOrientacaoAberta] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [alergias, setAlergias] = useState("");
  const [condicoes, setCondicoes] = useState("");
  const [medicamentosUso, setMedicamentosUso] = useState("");
  const [dataPesagem, setDataPesagem] = useState("");
  const [pesoConfirmado, setPesoConfirmado] = useState(false);
  const [riscoConfirmado, setRiscoConfirmado] = useState(false);

  useEffect(() => {
    const carregar = () => {
      loadPacientes()
        .then(setPacientes)
        .catch(() => setPacientes([]));
    };
    carregar();
    return subscribeStorage(carregar);
  }, []);

  const medicamentosFiltrados = useMemo(
    () =>
      medicamentos.filter((m) =>
        modo === "anestesico" ? m.categoria === "Anestésicos locais" : m.categoria !== "Anestésicos locais"
      ),
    [modo]
  );
  const med = useMemo(() => medicamentos.find((m) => m.id === medId), [medId]);
  const topico = med ? med.doseMgKgPorDose.max === 0 : false;
  const anestesico = modo === "anestesico";
  const apresentacao = med?.apresentacoes.find((a) => a.id === apId);

  const limiteAnestesico = useMemo(
    () => (med && apId ? calcularLimiteAnestesico(med, Number(peso), apId) : null),
    [med, apId, peso]
  );
  // Show limits based on current state (computed inline)
  const limitesVisiveis = anestesico && Number(peso) > 0 && apresentacao;

  const doseNumero = Number(doseMgKg) || 0;
  const pesoNumero = Number(peso) || 0;
  const mgDoseAtual = doseNumero * pesoNumero;
  const excedePorKg = !!(anestesico && med && doseNumero > med.doseMgKgPorDose.max);
  const excedeAbsoluto = !!(
    anestesico &&
    med?.doseMaxMgPorDia &&
    mgDoseAtual > med.doseMaxMgPorDia
  );
  const bloqueado = excedePorKg || excedeAbsoluto;
  const percentualDose =
    anestesico && limiteAnestesico && limiteAnestesico.mgMaximo > 0
      ? Math.min(100, Math.round((mgDoseAtual / limiteAnestesico.mgMaximo) * 100))
      : 0;
  const tubetesCalculados = resultado
    ? Math.min(
        Math.floor(resultado.mlPorDose / 1.8),
        limiteAnestesico?.tubetes ?? Number.POSITIVE_INFINITY
      )
    : 0;
  const tubetesProcedimentoNumero = Number(tubetesProcedimento) || 0;
  const excedeProcedimento = !!(
    anestesico &&
    limiteAnestesico &&
    tubetesProcedimentoNumero > limiteAnestesico.tubetes
  );

  const pesoDesatualizado = useMemo(() => {
    if (!dataPesagem) return false;
    const data = new Date(dataPesagem);
    if (Number.isNaN(data.getTime())) return false;
    return Date.now() - data.getTime() > 90 * 24 * 60 * 60 * 1000;
  }, [dataPesagem]);
  const pesoBloqueado = pesoDesatualizado && !pesoConfirmado;

  const alergiaCritica = useMemo(() => {
    if (!med || !alergias.trim()) return false;
    const termo = alergias.toLowerCase();
    return [med.nome, med.principioAtivo]
      .map((t) => t.toLowerCase().split(/[^a-zà-ú]+/)[0])
      .filter((t) => t.length > 3)
      .some((t) => termo.includes(t));
  }, [med, alergias]);

  const contraindicacaoEncontrada = useMemo(() => {
    if (!med || !condicoes.trim()) return null;
    const termo = condicoes.toLowerCase();
    return (
      med.contraindicacoes.find((c) =>
        c
          .toLowerCase()
          .split(/[^a-zà-ú]+/)
          .filter((p) => p.length > 5)
          .some((p) => termo.includes(p))
      ) ?? null
    );
  }, [med, condicoes]);

  const comparadorAnestesicos = useMemo(() => {
    if (!anestesico || !(Number(peso) > 0)) return [] as {
      med: Medicamento;
      limite: LimiteAnestesico;
    }[];
    return medicamentos
      .filter((m) => m.categoria === "Anestésicos locais")
      .map((m) => ({ med: m, limite: calcularLimiteAnestesico(m, Number(peso)) }))
      .filter((x): x is { med: Medicamento; limite: LimiteAnestesico } => x.limite !== null);
  }, [anestesico, peso]);

  function carregarPaciente(id: string) {
    const p = pacientes.find((x) => x.id === id);
    if (!p) return;
    setPacienteSel(id);
    setNome(p.nome);
    setPeso(String(p.pesoKg));
    const usarAnos = p.idadeMeses >= 12 && p.idadeMeses % 12 === 0;
    setIdadeUnidade(usarAnos ? "anos" : "meses");
    setIdadeValor(String(usarAnos ? p.idadeMeses / 12 : p.idadeMeses));
  }

  async function salvarPacienteAtual() {
    if (!nome.trim() || !(Number(peso) > 0)) {
      toast.error("Informe nome e peso para salvar o paciente.");
      return;
    }
    try {
      const salvo = await savePaciente({ nome, pesoKg: Number(peso), idadeMeses });
      setPacientes(await loadPacientes());
      setPacienteSel(salvo.id);
      toast.success("Paciente salvo para reutilizar.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar o paciente.");
    }
  }

  async function excluirPaciente() {
    if (!pacienteSel) return;
    try {
      await removePaciente(pacienteSel);
      setPacientes(await loadPacientes());
      setPacienteSel("");
      toast.success("Paciente removido.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível remover o paciente.");
    }
  }

  const textoOrientacao = useMemo(() => {
    if (!resultado || !med) return "";
    const ap = med.apresentacoes.find((a) => a.id === apId);
    const linhas = [
      `ORIENTAÇÃO — ${nome.trim() || "Paciente"}`,
      `Data: ${new Date().toLocaleDateString("pt-BR")}`,
      "",
      `Anestésico/medicamento: ${med.nome}`,
      `Peso: ${peso} kg${idadeValor ? ` · Idade: ${idadeValor} ${idadeUnidade}` : ""}`,
    ];
    if (anestesico) {
      linhas.push(
        `Dose máxima por procedimento: ${resultado.mgPorDose} mg (${resultado.mlPorDose} mL)`,
        `Cada tubete (1,8 mL): ${ap ? (ap.concentracaoMgMl * 1.8).toFixed(1) : "-"} mg`,
        `Tubetes que podem ser aplicados: ${tubetesCalculados}`,
        "",
        "Limite por procedimento, não diário. Aspiração obrigatória antes da injeção."
      );
    } else {
      linhas.push(
        `Dose: ${resultado.mgPorDose} mg (${resultado.mlPorDose} mL) por administração`,
        `Frequência: ${resultado.dosesPorDia}x/dia por ${resultado.duracaoDias} dia(s)`,
        `Total: ${resultado.mgTotal} mg / ${resultado.mlTotal} mL`
      );
    }
    linhas.push("", "Documento auxiliar. Não substitui a avaliação clínica.");
    return linhas.join("\n");
  }, [resultado, med, apId, nome, peso, idadeValor, idadeUnidade, anestesico]);

  async function copiarOrientacao() {
    if (!textoOrientacao) return;
    await navigator.clipboard.writeText(textoOrientacao);
    toast.success("Orientação copiada.");
  }

  function imprimirOrientacao() {
    const janela = window.open("", "_blank", "width=640,height=720");
    if (!janela) {
      toast.error("Permita pop-ups para imprimir a orientação.");
      return;
    }
    const texto = textoOrientacao.replace(/</g, "&lt;");
    janela.document.write(
      `<pre style="font-family: system-ui, sans-serif; white-space: pre-wrap; padding: 24px; font-size: 14px; line-height: 1.5;">${texto}</pre>`
    );
    janela.document.close();
    janela.focus();
    janela.print();
  }

  async function copiarResultado() {
    if (!resultado || !med) return;
    const ap = med.apresentacoes.find((a) => a.id === apId);
    const texto = anestesico
      ? [
          `Paciente: ${nome || "-"}`,
          `Anestésico: ${med.nome}`,
          `Dose máxima: ${resultado.mgPorDose} mg (${resultado.mlPorDose} mL)`,
          `Cada tubete (1,8 mL): ${ap ? (ap.concentracaoMgMl * 1.8).toFixed(1) : "-"} mg`,
          `Tubetes que podem ser aplicados: ${tubetesCalculados}`,
        ].join("\n")
      : [
          `Paciente: ${nome || "-"}`,
          `Medicamento: ${med.nome}`,
          `Dose: ${resultado.mgPorDose} mg (${resultado.mlPorDose} mL) por administração`,
          `Frequência: ${resultado.dosesPorDia}x/dia`,
          `Duração: ${resultado.duracaoDias} dia(s)`,
          `Total: ${resultado.mgTotal} mg / ${resultado.mlTotal} mL`,
        ].join("\n");
    await navigator.clipboard.writeText(texto);
    toast.success("Resultado copiado.");
  }

  function resetar() {
    setNome("");
    setIdadeValor("");
    setPeso("");
    setMedId("");
    setApId("");
    setDoseMgKg("");
    setDosesPorDia("");
    setDuracao("");
    setTubetesProcedimento("");
    setPacienteSel("");
    setOrientacaoAberta(false);
    setAlergias("");
    setCondicoes("");
    setMedicamentosUso("");
    setDataPesagem("");
    setPesoConfirmado(false);
    setRiscoConfirmado(false);
    setEtapa(0);
    setResultado(null);
    setErros([]);
  }

  function handleCalcular() {
    setErros([]);
    setResultado(null);
    if (pesoBloqueado) {
      setErros(["Confirme o peso atual antes de calcular."]);
      toast.error("Peso desatualizado: confirme o peso atual.");
      return;
    }
    if (alergiaCritica) {
      setErros(["Alergia registrada ao princípio ativo. Cálculo bloqueado por segurança."]);
      toast.error("Alergia registrada: cálculo bloqueado.");
      return;
    }
    if (contraindicacaoEncontrada && !riscoConfirmado) {
      setErros([
        `Contraindicação identificada (${contraindicacaoEncontrada}). Confirme a revisão clínica para continuar.`,
      ]);
      toast.error("Revisão clínica obrigatória antes do cálculo.");
      return;
    }
    if (!med) {
      setErros(["Selecione um medicamento."]);
      return;
    }
    if (topico) {
      setErros(["Medicamento de uso tópico: não há cálculo sistêmico aplicável."]);
      return;
    }
    const ap = med.apresentacoes.find((a) => a.id === apId);
    if (!ap) {
      setErros(["Selecione uma apresentação."]);
      return;
    }
    // Build params with anesthetic defaults
    const frequencia = anestesico ? 1 : Number(dosesPorDia);
    const dias = anestesico ? 1 : Number(duracao);
    const params = {
      medicamento: med,
      apresentacaoId: apId,
      pesoKg: Number(peso),
      idadeMeses: idadeValor.trim() === "" ? undefined : idadeMeses,
      doseMgKg: Number(doseMgKg),
      dosesPorDia: frequencia,
      duracaoDias: dias,
    };
    // Validate limits before calculating
    const errosLimite: string[] = [];
    if (med.doseMgKgPorDose.max > 0 && Number(doseMgKg) > med.doseMgKgPorDose.max) {
      errosLimite.push(
        `Dose por administração acima do máximo permitido (${med.doseMgKgPorDose.max} mg/kg). Não é permitido calcular acima do limite.`
      );
    }
    if (!anestesico && med.frequenciaPorDia.max > 0 && Number(dosesPorDia) > med.frequenciaPorDia.max) {
      errosLimite.push(
        `Frequência acima do máximo permitido (${med.frequenciaPorDia.max} doses/dia). Não é permitido calcular acima do limite.`
      );
    }
    const mgPorDiaEstimado = Number(doseMgKg) * Number(peso) * frequencia;
    if (!anestesico && med.doseMaxMgKgPorDia > 0 && Number(peso) > 0 && mgPorDiaEstimado / Number(peso) > med.doseMaxMgKgPorDia) {
      errosLimite.push(
        `Dose diária acima do máximo permitido (${med.doseMaxMgKgPorDia} mg/kg/dia). Não é permitido calcular acima do limite.`
      );
    }
    if (med.doseMaxMgPorDia && mgPorDiaEstimado > med.doseMaxMgPorDia) {
      errosLimite.push(
        anestesico
          ? `Dose acima do máximo absoluto permitido (${med.doseMaxMgPorDia} mg por procedimento). Não é permitido calcular acima do limite.`
          : `Dose diária acima do máximo absoluto permitido (${med.doseMaxMgPorDia} mg/dia). Não é permitido calcular acima do limite.`
      );
    }
    if (
      anestesico &&
      limiteAnestesico &&
      Number(tubetesProcedimento) > limiteAnestesico.tubetes
    ) {
      errosLimite.push(
        `O procedimento previsto (${tubetesProcedimento} tubete(s)) excede o máximo de ${limiteAnestesico.tubetes} tubete(s) para este paciente.`
      );
    }
    // Show warning if user is approaching limits (80%+)
    if (!anestesico && med.doseMaxMgKgPorDia > 0 && Number(peso) > 0) {
      const percentual = (mgPorDiaEstimado / Number(peso)) / med.doseMaxMgKgPorDia * 100;
      if (percentual >= 80 && percentual < 100) {
        toast.error(`Atenção: dose estimada está em ${Math.round(percentual)}% do limite diário máximo.`);
      }
    }
    if (errosLimite.length) {
      setErros(errosLimite);
      toast.error("Dose acima do limite permitido. Cálculo bloqueado.");
      return;
    }

    try {
      const r = calcularDose(params);
      setResultado(r);
      setEtapa(3);
      saveCalculo({
        id: makeCalculoId(),
        criadoEm: new Date().toLocaleDateString("pt-BR"),
        crianca: {
          nome: nome.trim(),
          idadeMeses: idadeMeses,
          pesoKg: Number(peso),
        },
        medicamentoId: med.id,
        apresentacaoId: apId,
        doseMgKg: Number(doseMgKg),
        dosesPorDia: frequencia,
        duracaoDias: dias,
        resultado: r,
      })
        .then(() => toast.success("Cálculo realizado e salvo no histórico."))
        .catch(() => toast.error("Cálculo realizado, mas não foi possível salvar no histórico."));
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erro no cálculo.";
      setErros([msg]);
      toast.error("Verifique os campos informados.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {etapa === 2 && (
        <Tabs value={modo} onValueChange={(v) => {
          if (!v) return;
          setModo(v as "medicamento" | "anestesico");
          setMedId("");
          setApId("");
          setDoseMgKg("");
          setDosesPorDia("");
          setDuracao("");
          setTubetesProcedimento("");
          setResultado(null);
          setErros([]);
        }}>
          <TabsList>
            <TabsTrigger value="medicamento">Medicamento</TabsTrigger>
            <TabsTrigger value="anestesico">Anestésico</TabsTrigger>
          </TabsList>
        </Tabs>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Calculadora farmacológica</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fluxo guiado: identifique o paciente, confira a segurança, escolha o produto e revise o resultado.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetar} className="w-fit">
          <RotateCcw data-icon="inline-start" />
          Limpar
        </Button>
      </div>

      <ol className="grid gap-2 sm:grid-cols-4">
        {[
          { titulo: "Paciente", desc: "Identificação" },
          { titulo: "Segurança", desc: "Alergias e condições" },
          { titulo: "Cálculo", desc: "Produto e dose" },
          { titulo: "Resultado", desc: "Conferência" },
        ].map((p, i) => {
          const ativo = etapa === i;
          const concluido = etapa > i;
          const podeVoltar = i <= etapa && (i < 3 || !!resultado);
          return (
            <li key={p.titulo}>
              <button
                type="button"
                onClick={() => podeVoltar && setEtapa(i)}
                disabled={!podeVoltar}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  ativo
                    ? "border-primary/40 bg-primary/10"
                    : concluido
                      ? "border-border/70 bg-muted/20"
                      : "border-border/60 bg-transparent opacity-60"
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    ativo || concluido
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {concluido ? <CheckCircle2 className="size-3.5" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium leading-tight">{p.titulo}</span>
                  <span className="block text-xs leading-tight text-muted-foreground">{p.desc}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card className="surface-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalculatorIcon className="size-4" />
              </span>
              Dados clínicos
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {etapa === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {pacientes.length > 0 && (
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <Label>Paciente salvo</Label>
                  <div className="flex gap-2">
                    <Select
                      value={pacienteSel}
                      onValueChange={(v) => v && carregarPaciente(v)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue>
                          {(v: string | null) =>
                            v ? pacientes.find((p) => p.id === v)?.nome ?? v : "Selecione para reutilizar"
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {pacientes.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.nome} · {p.pesoKg} kg
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Excluir paciente salvo"
                      onClick={excluirPaciente}
                      disabled={!pacienteSel}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="nome">Nome do paciente</Label>
                <div className="flex gap-2">
                  <Input
                    id="nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Nome do paciente"
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    onClick={salvarPacienteAtual}
                    aria-label="Salvar paciente para reutilizar"
                  >
                    <UserPlus className="size-4" />
                    Salvar
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="idade">Idade</Label>
                <div className="flex gap-2">
                  <Input id="idade" type="number" min={0} value={idadeValor} onChange={(e) => setIdadeValor(e.target.value)} className="flex-1" />
                  <Select value={idadeUnidade} onValueChange={(v) => v && setIdadeUnidade(v as "meses" | "anos")}>
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meses">Meses</SelectItem>
                      <SelectItem value="anos">Anos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="peso">Peso (kg)</Label>
                <Input id="peso" type="number" step="0.1" min={0} value={peso} onChange={(e) => setPeso(e.target.value)} />
              </div>
            </div>
            )}

            {etapa === 1 && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="dataPesagem">Data da última pesagem</Label>
                  <Input
                    id="dataPesagem"
                    type="date"
                    value={dataPesagem}
                    onChange={(e) => {
                      setDataPesagem(e.target.value);
                      setPesoConfirmado(false);
                    }}
                  />
                </div>
                {pesoDesatualizado && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <div className="flex flex-col gap-2">
                      <span>
                        Pesagem com mais de 90 dias. Confirme o peso atual antes de calcular.
                      </span>
                      <label className="flex items-center gap-2 text-xs">
                        <Checkbox
                          checked={pesoConfirmado}
                          onCheckedChange={(v) => setPesoConfirmado(!!v)}
                        />
                        Confirmo o peso atual de {peso || "—"} kg
                      </label>
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="alergias">Alergias conhecidas</Label>
                  <Textarea
                    id="alergias"
                    value={alergias}
                    onChange={(e) => setAlergias(e.target.value)}
                    placeholder="Ex.: penicilina, lidocaína, AINEs"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="condicoes">Condições clínicas relevantes</Label>
                  <Textarea
                    id="condicoes"
                    value={condicoes}
                    onChange={(e) => setCondicoes(e.target.value)}
                    placeholder="Ex.: asma, insuficiência renal, úlcera péptica"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="medicamentosUso">Medicamentos em uso</Label>
                  <Textarea
                    id="medicamentosUso"
                    value={medicamentosUso}
                    onChange={(e) => setMedicamentosUso(e.target.value)}
                    placeholder="Ex.: anticoagulante, corticoide"
                  />
                </div>
                {contraindicacaoEncontrada && (
                  <div className="flex flex-col gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
                    <span className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                      <span>
                        Possível contraindicação: {contraindicacaoEncontrada}. Revise antes de calcular.
                      </span>
                    </span>
                    <label className="flex items-center gap-2 text-xs">
                      <Checkbox
                        checked={riscoConfirmado}
                        onCheckedChange={(v) => setRiscoConfirmado(!!v)}
                      />
                      Revisei a condição clínica e confirmo o cálculo
                    </label>
                  </div>
                )}
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-3 text-xs text-muted-foreground">
                  <p className="flex items-center gap-1.5 font-medium text-foreground">
                    <ShieldCheck className="size-4 text-primary" />
                    Dados de segurança
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Estas informações ficam apenas neste dispositivo e servem para orientar a conferência
                    profissional. Elas não substituem a avaliação clínica.
                  </p>
                </div>
              </div>
            )}

            {etapa === 2 && (
              <>
            <div className="flex flex-col gap-2">
              <Label>Medicamento</Label>
              <Select
                value={medId}
                onValueChange={(v) => {
                  setMedId(v ?? "");
                  setApId("");
                  setDoseMgKg("");
                  setDosesPorDia("");
                  if (v && modo === "anestesico") {
                    const m = medicamentos.find((x) => x.id === v);
                    if (m) {
                      setDoseMgKg(String(m.doseMgKgPorDose.max));
                      if (m.apresentacoes.length) setApId(m.apresentacoes[0].id);
                    }
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {(v: string | null) => (v ? medicamentos.find((m) => m.id === v)?.nome ?? v : "Selecione um medicamento")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {medicamentosFiltrados.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {med && (
              <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-muted/30 p-4">
                {topico ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-200">
                    Medicamento de uso tópico. Não há cálculo sistêmico aplicável; confirme a posologia na bula.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      <Label>Apresentação</Label>
                      <Select value={apId} onValueChange={(v) => setApId(v ?? "")}>
                        <SelectTrigger className="w-full">
                          <SelectValue>
                            {(v: string | null) => (v ? med.apresentacoes.find((a) => a.id === v)?.nome ?? v : "Selecione uma apresentação")}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {med.apresentacoes.map((a) => (
                            <SelectItem key={a.id} value={a.id}>
                              {a.nome} ({a.observacao ?? `${a.concentracaoMgMl} ${a.unidade}`})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex flex-col gap-2">
                        <Label>{anestesico ? "Dose (mg/kg)" : "Dose (mg/kg)"}</Label>
                        <Input
                          type="number"
                          step="0.1"
                          min={med.doseMgKgPorDose.min > 0 ? med.doseMgKgPorDose.min : 0.1}
                          max={med.doseMgKgPorDose.max}
                          value={doseMgKg}
                          onChange={(e) => setDoseMgKg(e.target.value)}
                          placeholder={`${med.doseMgKgPorDose.min}-${med.doseMgKgPorDose.max}`}
                          className={bloqueado ? "border-destructive focus-visible:ring-destructive" : ""}
                        />
                        {anestesico && (
                          <p className={bloqueado ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                            {bloqueado
                              ? `Acima do máximo (${med.doseMgKgPorDose.max} mg/kg · ${med.doseMaxMgPorDia} mg absoluto).`
                              : `Máximo: ${med.doseMgKgPorDose.max} mg/kg`}
                          </p>
                        )}
                      </div>
                      {anestesico ? (
                        <div className="flex flex-col gap-2">
                          <Label>Tubetes previstos no procedimento</Label>
                          <Input
                            type="number"
                            min={0}
                            step={1}
                            value={tubetesProcedimento}
                            onChange={(e) => setTubetesProcedimento(e.target.value)}
                            placeholder="Ex.: 2"
                            className={excedeProcedimento ? "border-destructive focus-visible:ring-destructive" : ""}
                          />
                          {excedeProcedimento ? (
                            <p className="text-xs text-destructive">
                              Máximo para este paciente: {limiteAnestesico?.tubetes} tubete(s).
                            </p>
                          ) : (
                            <p className="text-xs text-muted-foreground">Serve para conferir se o procedimento cabe no limite.</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <Label>Doses por dia</Label>
                          <Input
                            type="number"
                            min={med.frequenciaPorDia.min}
                            max={med.frequenciaPorDia.max}
                            value={dosesPorDia}
                            onChange={(e) => setDosesPorDia(e.target.value)}
                            placeholder={`${med.frequenciaPorDia.min}-${med.frequenciaPorDia.max}`}
                          />
                        </div>
                      )}
                    </div>

                    {!anestesico && (
                      <div className="flex flex-col gap-2">
                        <Label>Duração (dias)</Label>
                        <Input type="number" min={1} value={duracao} onChange={(e) => setDuracao(e.target.value)} placeholder="Ex.: 5" />
                      </div>
                    )}

                    {anestesico && med && (
                      <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-primary/30 bg-primary/5 p-4">
                        <div className="flex flex-col gap-2">
                          <Label>Dose máx. recomendada (mg/kg)</Label>
                          <Input value={med.doseMgKgPorDose.max} readOnly className="bg-muted/50" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <Label>Dose máx. absoluta (mg)</Label>
                          <Input value={med.doseMaxMgPorDia ?? "—"} readOnly className="bg-muted/50" />
                        </div>
                        {med.vasoconstrictor && (
                          <div className="sm:col-span-2 rounded-lg bg-background/60 p-3 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {med.vasoconstrictor.nome}
                            </span>
                            {med.vasoconstrictor.doseMaxMg ? (
                              <>
                                {" "}· limite {limiteAnestesico?.vasoconstrictor?.mgMaximo ?? "—"} mg por
                                procedimento
                                {limiteAnestesico?.vasoconstrictor
                                  ? ` · até ${limiteAnestesico.vasoconstrictor.tubetes} tubete(s)`
                                  : ""}
                              </>
                            ) : (
                              <> · limite de vasoconstritor não calculado</>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {anestesico && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                        <p className="font-semibold text-amber-100">Limite para este paciente</p>
                        {limitesVisiveis && limiteAnestesico ? (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-amber-300">Máximo por procedimento:</p>
                            <p className="tabular-nums font-medium text-amber-100">{limiteAnestesico.mgMaximo} mg</p>
                            <p className="text-xs text-amber-300">({limiteAnestesico.mlMaximo} mL)</p>
                            <p className="text-xs text-amber-200">Cada tubete (1,8 mL) contém {apresentacao ? (apresentacao.concentracaoMgMl * 1.8).toFixed(1) : "-"} mg</p>
                            <p className="text-xs text-amber-100 font-semibold">Tubetes que podem ser aplicados: até {limiteAnestesico.tubetes}</p>
                            {limiteAnestesico.vasoconstrictor && (
                              <p className="text-xs text-amber-200">
                                Vasoconstritor: {limiteAnestesico.vasoconstrictor.nome} · máx.{" "}
                                {limiteAnestesico.vasoconstrictor.mgMaximo} mg ({" "}
                                {limiteAnestesico.vasoconstrictor.tubetes} tubete(s))
                              </p>
                            )}
                            {excedeProcedimento && (
                              <p className="text-xs font-semibold text-destructive">
                                O procedimento previsto ({tubetesProcedimento} tubete(s)) excede o limite.
                              </p>
                            )}
                            <p className="text-xs text-amber-400/80">Dose máxima por procedimento, não diária</p>
                          </div>
                        ) : limitesVisiveis && !limiteAnestesico ? (
                          <p className="mt-1 text-amber-200/80">Informe o peso e a apresentação para ver o volume máximo permitido.</p>
                        ) : (
                          <p className="mt-1 text-amber-200/80">Defina peso e apresentação acima</p>
                        )}
                      </div>
                    )}

                    <div className="rounded-xl bg-card p-3 text-xs text-muted-foreground">
                      {anestesico ? (
                        <>
                          Teto por procedimento: {med.doseMgKgPorDose.max} mg/kg
                          {med.doseMaxMgPorDia ? ` · máximo absoluto ${med.doseMaxMgPorDia} mg` : ""}
                        </>
                      ) : (
                        <>
                          Faixa recomendada: {med.doseMgKgPorDose.min}-{med.doseMgKgPorDose.max} mg/kg/dose · máx.{" "}
                          {med.doseMaxMgKgPorDia} mg/kg/dia
                          {med.doseMaxMgPorDia ? ` · máx. absoluto ${med.doseMaxMgPorDia} mg/dia` : ""}
                        </>
                      )}
                      <br />
                      Contraindicações: {med.contraindicacoes.join("; ")}
                    </div>
                  </>
                )}
              </div>
            )}

            {(alergias.trim() || condicoes.trim() || medicamentosUso.trim()) && (
              <div className="rounded-xl border border-border/70 bg-muted/30 p-3 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">Dados de segurança informados</p>
                {alergias.trim() && <p className="mt-1">Alergias: {alergias.trim()}</p>}
                {condicoes.trim() && <p>Condições: {condicoes.trim()}</p>}
                {medicamentosUso.trim() && <p>Em uso: {medicamentosUso.trim()}</p>}
              </div>
            )}
            {alergiaCritica && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>Alergia registrada ao princípio ativo. Cálculo bloqueado por segurança.</span>
              </div>
            )}
            {contraindicacaoEncontrada && (
              <div className="flex flex-col gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
                <span className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span>Possível contraindicação: {contraindicacaoEncontrada}.</span>
                </span>
                <label className="flex items-center gap-2 text-xs">
                  <Checkbox
                    checked={riscoConfirmado}
                    onCheckedChange={(v) => setRiscoConfirmado(!!v)}
                  />
                  Revisei a condição clínica e confirmo o cálculo
                </label>
              </div>
            )}
            {anestesico && bloqueado && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  Dose acima do máximo permitido
                  {excedeAbsoluto ? ` (${med?.doseMaxMgPorDia} mg absoluto)` : ""}. Reduza a dose para
                  liberar o cálculo.
                </span>
              </div>
            )}
            {anestesico && excedeProcedimento && !bloqueado && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  O procedimento previsto excede o máximo de {limiteAnestesico?.tubetes} tubete(s) para
                  este paciente.
                </span>
              </div>
            )}
            {!topico && (
              <Button
                onClick={handleCalcular}
                className="w-full"
                size="lg"
                disabled={bloqueado || excedeProcedimento || pesoBloqueado || alergiaCritica}
              >
                <Save data-icon="inline-start" />
                Calcular e salvar
              </Button>
            )}
              </>
            )}

            {etapa === 3 && resultado && (
              <div className="flex flex-col gap-4">
                <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
                  <p className="text-xs text-muted-foreground">Cálculo concluído para</p>
                  <p className="text-lg font-semibold">{nome.trim() || "Paciente"}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {med?.nome} · {resultado.mgPorDose} mg · {resultado.mlPorDose} mL
                    {anestesico ? ` · ${tubetesCalculados} tubete(s)` : ""}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                  <p className="font-semibold text-amber-100">Conferência profissional obrigatória</p>
                  <p className="mt-1 leading-relaxed">
                    Verifique a condição clínica, a dose acumulada, a formulação e as recomendações da
                    referência antes de administrar. O resultado não é uma autorização automática.
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  O cálculo foi salvo no histórico deste dispositivo.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4">
              {etapa > 0 ? (
                <Button variant="outline" onClick={() => setEtapa((e) => Math.max(0, e - 1))}>
                  <ChevronLeft data-icon="inline-start" />
                  Voltar
                </Button>
              ) : (
                <span />
              )}
              {etapa === 0 && (
                <Button
                  className="ml-auto"
                  onClick={() => {
                    if (!(Number(peso) > 0)) {
                      toast.error("Informe o peso para continuar.");
                      return;
                    }
                    setEtapa(1);
                  }}
                >
                  Próximo
                  <ChevronRight data-icon="inline-end" />
                </Button>
              )}
              {etapa === 1 && (
                <Button className="ml-auto" onClick={() => setEtapa(2)}>
                  Próximo
                  <ChevronRight data-icon="inline-end" />
                </Button>
              )}
              {etapa === 3 && (
                <Button variant="outline" className="ml-auto" onClick={resetar}>
                  <RotateCcw data-icon="inline-start" />
                  Novo cálculo
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          {erros.length > 0 && (
            <Card className="border-destructive/40 bg-destructive/5">
              <CardContent className="p-5">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-destructive">
                  <AlertTriangle className="size-4" />
                  Verifique os dados
                </div>
                <ul className="list-disc flex flex-col gap-1 pl-5 text-sm text-destructive">
                  {erros.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {resultado ? (
            <Card className="overflow-hidden">
              <CardHeader className="bg-muted/40">
                <CardTitle className="flex flex-wrap items-center gap-2">
                  Resultado do cálculo
                  {resultado.dentroDoLimite ? (
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle2 className="size-3" />
                      Dentro do limite
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="gap-1">
                      <AlertTriangle className="size-3" />
                      Atenção
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                {anestesico ? (
                  <>
                    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
                      <p className="text-xs font-medium text-muted-foreground">Tubetes que podem ser aplicados</p>
                      <p className="mt-1 text-4xl font-bold tabular-nums">{tubetesCalculados}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        tubete(s) de 1,8 mL · cada tubete contém{" "}
                        {apresentacao ? (apresentacao.concentracaoMgMl * 1.8).toFixed(1) : "-"} mg
                      </p>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {[
                        ["Dose máxima (mg)", `${resultado.mgPorDose} mg`],
                        ["Volume máximo (mL)", `${resultado.mlPorDose} mL`],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-2xl border border-border/70 bg-muted/30 p-3">
                          <p className="text-xs text-muted-foreground">{label}</p>
                          <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["mg por dose", `${resultado.mgPorDose} mg`],
                      ["mL por dose", `${resultado.mlPorDose} mL`],
                      ["mg por dia", `${resultado.mgPorDia} mg`],
                      ["mL por dia", `${resultado.mlPorDia} mL`],
                      ["Total (mg)", `${resultado.mgTotal} mg`],
                      ["Total (mL)", `${resultado.mlTotal} mL`],
                      ["Doses/dia", `${resultado.dosesPorDia}`],
                      ["Duração", `${resultado.duracaoDias} dia(s)`],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl border border-border/70 bg-muted/30 p-3">
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
                      </div>
                    ))}
                  </div>
                )}

                {anestesico && limiteAnestesico && (
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Uso da dose máxima</span>
                      <span className="tabular-nums">{percentualDose}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cnBar(percentualDose)}
                        style={{ width: `${percentualDose}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {resultado.mgPorDose} mg de {limiteAnestesico.mgMaximo} mg possíveis
                    </p>
                  </div>
                )}

                {!anestesico && med && Number(peso) > 0 && (
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Uso da dose máxima diária</span>
                      <span className="tabular-nums">
                        {Math.round((resultado.mgPorDia / (med.doseMaxMgKgPorDia * Number(peso))) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            (resultado.mgPorDia / (med.doseMaxMgKgPorDia * Number(peso))) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4 rounded-2xl border border-border/70 bg-muted/30 p-4 text-xs text-muted-foreground">
                  <p className="mb-1 font-semibold text-foreground">Como foi calculado</p>
                  <p>1. mg = {doseMgKg} mg/kg × {peso} kg = {resultado.mgPorDose} mg</p>
                  <p>2. mL = {resultado.mgPorDose} mg ÷ {apresentacao?.concentracaoMgMl} mg/mL = {resultado.mlPorDose} mL</p>
                  {anestesico ? (
                    <p>
                      3. Tubetes = {resultado.mlPorDose} mL ÷ 1,8 mL = {tubetesCalculados}{" "}
                      (arredondado para baixo)
                    </p>
                  ) : (
                    <>
                      <p>3. mg/dia = {resultado.mgPorDose} mg × {resultado.dosesPorDia} = {resultado.mgPorDia} mg</p>
                      <p>4. Total = {resultado.mgPorDia} mg × {resultado.duracaoDias} dia(s) = {resultado.mgTotal} mg</p>
                      <p>5. Total mL = {resultado.mlTotal} mL</p>
                    </>
                  )}
                </div>

                {anestesico && (
                  <p className="mt-3 text-xs text-amber-300/90">
                    ⚠ Limite por procedimento (não diário). Aspiração obrigatória antes da injeção.
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={copiarResultado}>
                    <Copy data-icon="inline-start" />
                    Copiar resultado
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setOrientacaoAberta(true)}>
                    <FileText data-icon="inline-start" />
                    Gerar orientação
                  </Button>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  Confirme a prescrição com a bula e fontes oficiais. Este cálculo é auxiliar e não substitui
                  avaliação clínica.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex min-h-56 flex-col items-center justify-center p-8 text-center">
                <CalculatorIcon className="mb-3 size-10 text-muted-foreground" />
                <p className="font-semibold">Aguardando cálculo</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Preencha os dados clínicos e clique em calcular.
                </p>
              </CardContent>
            </Card>
          )}

          {anestesico && comparadorAnestesicos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Syringe className="size-5 text-primary" />
                  Comparador de anestésicos
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="text-xs text-muted-foreground">
                  Para {peso} kg · tubetes de 1,8 mL, arredondado para baixo.
                </p>
                {comparadorAnestesicos.map(({ med: m, limite }) => {
                  const ativo = m.id === medId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMedId(m.id);
                        setApId(m.apresentacoes[0]?.id ?? "");
                        setDoseMgKg(String(m.doseMgKgPorDose.max));
                        setResultado(null);
                        setErros([]);
                      }}
                      className={
                        ativo
                          ? "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/40 bg-primary/10 p-3 text-left"
                          : "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/20 p-3 text-left transition-colors hover:bg-muted/40"
                      }
                    >
                      <span className="min-w-0 flex-1 text-sm font-medium">{m.nome}</span>
                      <span className="flex items-center gap-2 text-xs">
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                          {limite.tubetes} tubetes
                        </span>
                        <span className="text-muted-foreground">{limite.mgMaximo} mg</span>
                      </span>
                    </button>
                  );
                })}
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <TrendingUp className="size-3.5" />
                  Clique em um anestésico para usá-lo no cálculo.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={orientacaoAberta} onOpenChange={setOrientacaoAberta}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Orientação / resumo do cálculo</DialogTitle>
          </DialogHeader>
          <pre className="max-h-[45vh] overflow-auto whitespace-pre-wrap rounded-xl bg-muted/40 p-4 font-sans text-sm">
            {textoOrientacao}
          </pre>
          <div className="flex flex-wrap gap-2">
            <Button onClick={copiarOrientacao}>
              <Copy data-icon="inline-start" />
              Copiar
            </Button>
            <Button variant="outline" onClick={imprimirOrientacao}>
              <Printer data-icon="inline-start" />
              Imprimir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cnBar(percentual: number) {
  return `h-full rounded-full transition-all duration-500 ${
    percentual >= 90 ? "bg-destructive" : "bg-primary"
  }`;
}
