"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { loadPerfil, loadCalculos, PERFIL_VAZIO } from "@/lib/storage";
import type { PerfilProfissional } from "@/lib/storage";
import { medicamentos } from "@/lib/medicamentos";
import {
  Copy,
  Printer,
  FileDown,
  FileText,
  Plus,
  Trash2,
  UserRound,
  Stethoscope,
} from "lucide-react";

type ItemReceita = {
  id: string;
  medicamentoId: string;
  medicamento: string;
  concentracao: string;
  dose: string;
  via: string;
  intervalo: string;
  duracao: string;
  observacoes: string;
};

let itemCounter = 0;
function criarItem(initial?: Partial<ItemReceita>): ItemReceita {
  return {
    id: `item-${itemCounter++}`,
    medicamentoId: initial?.medicamentoId ?? "",
    medicamento: initial?.medicamento ?? "",
    concentracao: initial?.concentracao ?? "",
    dose: initial?.dose ?? "",
    via: initial?.via ?? "Oral",
    intervalo: initial?.intervalo ?? "",
    duracao: initial?.duracao ?? "",
    observacoes: initial?.observacoes ?? "",
  };
}

const tiposReceita = [
  { id: "simples", nome: "Receita simples" },
  { id: "magistral", nome: "Receita magistral" },
  { id: "especial", nome: "Receita de controle especial" },
  { id: "odontologica", nome: "Receita odontológica" },
];

const modelosReceita = [
  { id: "livre", nome: "Livre", observacoes: "" },
  { id: "analgesia", nome: "Analgesia pós-procedimento", observacoes: "Uso conforme necessidade. Reavaliar após 48-72 horas." },
  { id: "antibiotico", nome: "Antibioticoterapia", observacoes: "Completar o esquema prescrito mesmo com melhora dos sintomas." },
  { id: "anti-inflamatorio", nome: "Anti-inflamatório", observacoes: "Administrar com alimentos. Evitar em caso de desconforto gástrico." },
  { id: "corticoide", nome: "Corticoide de curta duração", observacoes: "Uso por tempo limitado. Reavaliar necessidade clínica." },
];

export default function ReceitasPage() {
  const [perfil, setPerfil] = useState<PerfilProfissional>(PERFIL_VAZIO);
  const [itens, setItens] = useState<ItemReceita[]>([criarItem()]);

  useEffect(() => {
    loadPerfil().then(setPerfil).catch(() => {});
    loadCalculos()
      .then((calculos) => {
        const c = calculos[0];
        if (!c) return;
        const med = medicamentos.find((m) => m.id === c.medicamentoId);
        const ap = med?.apresentacoes.find((a) => a.id === c.apresentacaoId);
        setItens([
          criarItem({
            medicamentoId: med?.id ?? "",
            medicamento: med?.nome ?? "",
            concentracao: ap?.observacao ?? ap?.unidade ?? "",
            dose: `${c.resultado.mgPorDose} mg (${c.resultado.mlPorDose} mL) por dose`,
            intervalo: `a cada ${Math.round(24 / c.dosesPorDia)}h`,
            duracao: `${c.duracaoDias} dia(s)`,
          }),
        ]);
      })
      .catch(() => {});
  }, []);
  const [observacoesGerais, setObservacoesGerais] = useState("");
  const [modelo, setModelo] = useState("livre");
  const [tipoReceita, setTipoReceita] = useState("simples");

  const texto = useMemo(() => {
    const lista = itens
      .map((item, index) => {
        const linhas = [
          `${index + 1}. ${item.medicamento || "Medicamento não informado"}`,
          `   Concentração: ${item.concentracao || "—"}`,
          `   Dose: ${item.dose || "—"}`,
          `   Via: ${item.via || "—"}`,
          `   Intervalo: ${item.intervalo || "—"}`,
          `   Duração: ${item.duracao || "—"}`,
        ];
        if (item.observacoes) linhas.push(`   Observações: ${item.observacoes}`);
        return linhas.join("\n");
      })
      .join("\n\n");

    return (
      `RECEITA ODONTOLÓGICA\n` +
      `Tipo: ${tiposReceita.find((t) => t.id === tipoReceita)?.nome ?? "Receita simples"}\n\n` +
      `Profissional: ${perfil.nome || "________________"}${perfil.cro ? ` - CRO ${perfil.cro}${perfil.uf ? `/${perfil.uf}` : ""}` : ""}\n` +
      `Especialidade: ${perfil.especialidade || "Odontologia"}\n` +
      `Clínica: ${perfil.clinica || "—"}\n\n` +
      `Medicamentos:\n${lista}\n\n` +
      `Observações gerais: ${observacoesGerais || "—"}\n\n` +
      `Data: ____/____/______\n` +
      `Assinatura: ____________________________\n`
    );
  }, [perfil, itens, observacoesGerais, tipoReceita]);

  function copiar() {
    navigator.clipboard.writeText(texto).then(() => toast.success("Texto copiado."));
  }

  function imprimir() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(
      `<html><head><title>Receita OdontoFarma</title><style>body{font-family:Arial,sans-serif;padding:32px;white-space:pre-wrap;line-height:1.6;max-width:720px;margin:0 auto}</style></head><body>${texto.replace(/</g, "&lt;")}</body></html>`
    );
    w.document.close();
    w.focus();
    w.print();
  }

  function aplicarModelo(id: string) {
    const m = modelosReceita.find((x) => x.id === id);
    setModelo(id);
    if (m) setObservacoesGerais(m.observacoes);
  }

  function gerarPdf() {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const margem = 16;
    const largura = doc.internal.pageSize.getWidth() - margem * 2;
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 16;

    function novaPaginaSeNecessario(espaco: number) {
      if (y + espaco > pageHeight - 20) {
        doc.addPage();
        y = 16;
      }
    }

    // Cabeçalho com logo e dados da clínica
    if (perfil.logoDataUrl) {
      try {
        doc.addImage(perfil.logoDataUrl, "PNG", margem, y, 24, 24);
      } catch {
        // ignora erro de imagem
      }
    }
    const xTexto = perfil.logoDataUrl ? margem + 28 : margem;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(perfil.clinica || perfil.nome || "Clínica Odontológica", xTexto, y + 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    if (perfil.endereco) doc.text(perfil.endereco, xTexto, y + 11);
    if (perfil.telefone) doc.text(`Tel.: ${perfil.telefone}`, xTexto, y + 16);
    doc.text(
      `${perfil.nome || "Profissional"}${perfil.cro ? `  ·  CRO ${perfil.cro}${perfil.uf ? `/${perfil.uf}` : ""}` : ""}`,
      xTexto,
      y + 21
    );
    y += 28;

    // Linha separadora
    doc.setDrawColor(180);
    doc.line(margem, y, margem + largura, y);
    y += 6;

    // Título da receita
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("RECEITA ODONTOLÓGICA", margem, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Tipo: ${tiposReceita.find((t) => t.id === tipoReceita)?.nome ?? "Receita simples"}`, margem + 80, y);
    y += 7;

    // Data
    doc.setFontSize(10);
    doc.text(`Data: ${new Date().toLocaleDateString("pt-BR")}`, margem, y);
    y += 5;
    if (perfil.especialidade) {
      doc.text(`Especialidade: ${perfil.especialidade}`, margem, y);
      y += 5;
    }
    y += 3;

    // Medicamentos
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Prescrição", margem, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    itens.forEach((item, index) => {
      novaPaginaSeNecessario(28);
      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${item.medicamento || "Medicamento não informado"}`, margem, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      const detalhes = [
        `Concentração: ${item.concentracao || "—"}`,
        `Dose: ${item.dose || "—"}`,
        `Via: ${item.via || "—"}`,
        `Intervalo: ${item.intervalo || "—"}`,
        `Duração: ${item.duracao || "—"}`,
      ];
      detalhes.forEach((d) => {
        doc.text(d, margem + 4, y);
        y += 4.5;
      });
      if (item.observacoes) {
        const linhasObs = doc.splitTextToSize(`Obs.: ${item.observacoes}`, largura - 4);
        doc.text(linhasObs, margem + 4, y);
        y += linhasObs.length * 4.5;
      }
      y += 3;
    });

    // Observações gerais
    if (observacoesGerais) {
      novaPaginaSeNecessario(12);
      doc.setFont("helvetica", "bold");
      doc.text("Observações gerais", margem, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      const linhasObs = doc.splitTextToSize(observacoesGerais, largura);
      doc.text(linhasObs, margem, y);
      y += linhasObs.length * 4.5 + 4;
    }

    // Assinatura
    novaPaginaSeNecessario(25);
    y += 6;
    doc.line(margem, y, margem + 70, y);
    y += 5;
    doc.setFontSize(9);
    doc.text("Assinatura do profissional", margem, y);
    y += 10;
    doc.setFontSize(8);
    doc.text(
      "Documento auxiliar. Valide medicamentos, doses e posologia com bula e fontes oficiais.",
      margem,
      y
    );
    doc.save(`receita-odontofarma.pdf`);
    toast.success("PDF gerado.");
  }

  function atualizarItem(id: string, campo: keyof ItemReceita, valor: string) {
    setItens((prev) => prev.map((item) => (item.id === id ? { ...item, [campo]: valor } : item)));
  }

  function adicionarMedicamento() {
    setItens((prev) => [...prev, criarItem()]);
  }

  function removerMedicamento(id: string) {
    if (itens.length <= 1) return;
    if (!window.confirm("Tem certeza que deseja remover este medicamento da receita?")) return;
    setItens((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Gerador de receitas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monte receitas com um ou vários medicamentos, reutilizando perfil e último cálculo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={copiar} variant="outline">
            <Copy data-icon="inline-start" />
            Copiar
          </Button>
          <Button onClick={imprimir}>
            <Printer data-icon="inline-start" />
            Imprimir
          </Button>
          <Button variant="secondary" onClick={gerarPdf}>
            <FileDown data-icon="inline-start" />
            PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="flex flex-col gap-6">
          <Card className="surface-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UserRound className="size-4" />
                </span>
                Profissional
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Tipo de receita</Label>
                <Select value={tipoReceita} onValueChange={(v) => v && setTipoReceita(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposReceita.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Modelo de receita</Label>
                <Select value={modelo} onValueChange={(v) => v && aplicarModelo(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um modelo" />
                  </SelectTrigger>
                  <SelectContent>
                    {modelosReceita.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold">
                  <Stethoscope className="size-4 text-primary" />
                  Profissional
                </p>
                <p className="mt-1 text-muted-foreground">
                  {perfil.nome || "Não informado"} {perfil.cro ? `· CRO ${perfil.cro}${perfil.uf ? `/${perfil.uf}` : ""}` : ""}
                  {perfil.especialidade ? ` · ${perfil.especialidade}` : ""}
                </p>
              </div>
            </CardContent>
          </Card>

          {itens.map((item, index) => (
            <Card key={item.id} className="surface-hover">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="size-4" />
                  </span>
                  Medicamento {index + 1}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removerMedicamento(item.id)}
                  disabled={itens.length === 1}
                  aria-label="Remover medicamento"
                >
                  <Trash2 className="size-4" />
                </Button>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label>Medicamento</Label>
                    <Select
                      value={item.medicamentoId || "custom"}
                      onValueChange={(value) => {
                        if (!value) return;
                        if (value === "custom") {
                          atualizarItem(item.id, "medicamentoId", "");
                          return;
                        }
                        const med = medicamentos.find((m) => m.id === value);
                        if (!med) return;
                        atualizarItem(item.id, "medicamentoId", med.id);
                        atualizarItem(item.id, "medicamento", med.nome);
                        const ap = med.apresentacoes[0];
                        if (ap && !item.concentracao) {
                          atualizarItem(item.id, "concentracao", ap.observacao ?? ap.unidade ?? "");
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um medicamento" />
                      </SelectTrigger>
                      <SelectContent>
                        {medicamentos.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.nome}
                          </SelectItem>
                        ))}
                        <SelectItem value="custom">Personalizado</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      value={item.medicamento}
                      onChange={(e) => atualizarItem(item.id, "medicamento", e.target.value)}
                      placeholder="Nome do medicamento (pode editar)"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Concentração</Label>
                    <Input
                      value={item.concentracao}
                      onChange={(e) => atualizarItem(item.id, "concentracao", e.target.value)}
                      placeholder="Ex.: 160 mg/5 mL"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Dose</Label>
                    <Input
                      value={item.dose}
                      onChange={(e) => atualizarItem(item.id, "dose", e.target.value)}
                      placeholder="Ex.: 150 mg"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Via</Label>
                    <Input
                      value={item.via}
                      onChange={(e) => atualizarItem(item.id, "via", e.target.value)}
                      placeholder="Oral"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Intervalo</Label>
                    <Input
                      value={item.intervalo}
                      onChange={(e) => atualizarItem(item.id, "intervalo", e.target.value)}
                      placeholder="Ex.: a cada 8h"
                    />
                  </div>
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label>Duração</Label>
                    <Input
                      value={item.duracao}
                      onChange={(e) => atualizarItem(item.id, "duracao", e.target.value)}
                      placeholder="Ex.: 5 dias"
                    />
                  </div>
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <Label>Observações do medicamento</Label>
                    <Textarea
                      value={item.observacoes}
                      onChange={(e) => atualizarItem(item.id, "observacoes", e.target.value)}
                      className="min-h-20"
                      placeholder="Ex.: após as refeições"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" onClick={adicionarMedicamento} className="self-start">
            <Plus data-icon="inline-start" />
            Adicionar medicamento
          </Button>

          <Card className="surface-hover">
            <CardHeader>
              <CardTitle>Observações gerais</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={observacoesGerais}
                onChange={(e) => setObservacoesGerais(e.target.value)}
                className="min-h-24"
                placeholder="Instruções adicionais para o paciente ou responsável..."
              />
            </CardContent>
          </Card>
        </div>

        <Card className="surface-hover">
          <CardHeader>
            <CardTitle>Pré-visualização</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="min-h-80 whitespace-pre-wrap rounded-2xl bg-muted/40 p-5 text-sm leading-relaxed">{texto}</pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
