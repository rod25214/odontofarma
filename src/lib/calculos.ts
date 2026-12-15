import type { Medicamento, ResultadoCalculo } from "./types";

export interface ParametrosCalculo {
  medicamento: Medicamento;
  apresentacaoId: string;
  pesoKg: number;
  idadeMeses?: number;
  doseMgKg: number;
  dosesPorDia: number;
  duracaoDias: number;
}

export function validarParametros(p: ParametrosCalculo): string[] {
  const erros: string[] = [];
  if (!p.medicamento) erros.push("Medicamento é obrigatório.");
  if (!p.apresentacaoId) erros.push("Apresentação é obrigatória.");
  if (!(p.pesoKg > 0)) erros.push("Peso deve ser maior que zero.");
  if (!(p.doseMgKg > 0)) erros.push("Dose (mg/kg) deve ser maior que zero.");
  if (!Number.isInteger(p.dosesPorDia) || p.dosesPorDia < 1) erros.push("Doses por dia deve ser inteiro ≥ 1.");
  if (!Number.isInteger(p.duracaoDias) || p.duracaoDias < 1) erros.push("Duração deve ser inteiro ≥ 1 dia.");
  const ap = p.medicamento?.apresentacoes.find((a) => a.id === p.apresentacaoId);
  if (!ap) erros.push("Apresentação inválida.");
  const { min, max } = p.medicamento?.doseMgKgPorDose ?? { min: 0, max: 0 };
  if (p.medicamento && (p.doseMgKg < min || p.doseMgKg > max)) {
    erros.push(`Dose mg/kg fora da faixa recomendada (${min}-${max}).`);
  }
  const { min: fmin, max: fmax } = p.medicamento?.frequenciaPorDia ?? { min: 0, max: 0 };
  if (p.medicamento && (p.dosesPorDia < fmin || p.dosesPorDia > fmax)) {
    erros.push(`Frequência fora da faixa recomendada (${fmin}-${fmax} doses/dia).`);
  }
  return erros;
}

export interface LimiteAnestesico {
  mgMaximo: number;
  mlMaximo: number;
  tubetes: number;
  mgPorTubete: number;
  vasoconstrictor: {
    nome: string;
    mgMaximo: number;
    mgPorTubete: number;
    tubetes: number;
  } | null;
}

/**
 * Limite de dose por procedimento para anestésicos locais.
 * Sempre arredonda a quantidade de tubetes para baixo.
 */
export function calcularLimiteAnestesico(
  med: Medicamento,
  pesoKg: number,
  apresentacaoId?: string
): LimiteAnestesico | null {
  const ap = apresentacaoId
    ? med.apresentacoes.find((a) => a.id === apresentacaoId)
    : med.apresentacoes[0];
  if (!ap || !(pesoKg > 0) || !(ap.concentracaoMgMl > 0)) return null;

  const porPeso = med.doseMgKgPorDose.max * pesoKg;
  const mgMaximo = med.doseMaxMgPorDia ? Math.min(porPeso, med.doseMaxMgPorDia) : porPeso;
  const mlMaximo = mgMaximo / ap.concentracaoMgMl;
  const mgPorTubete = ap.concentracaoMgMl * 1.8;

  let vasoconstrictor: LimiteAnestesico["vasoconstrictor"] = null;
  const v = med.vasoconstrictor;
  if (v && v.doseMaxMg && v.doseMaxMg > 0 && v.concentracaoMgMl > 0) {
    const porPesoV = v.doseMaxMgKg ? v.doseMaxMgKg * pesoKg : Number.POSITIVE_INFINITY;
    const mgMaxV = Math.min(porPesoV, v.doseMaxMg);
    const mgPorTubeteV = v.concentracaoMgMl * 1.8;
    vasoconstrictor = {
      nome: v.nome,
      mgMaximo: round(mgMaxV),
      mgPorTubete: round(mgPorTubeteV),
      tubetes: Math.floor(mgMaxV / mgPorTubeteV),
    };
  }

  const tubetesAnestesico = Math.floor(mlMaximo / 1.8);
  const tubetes = vasoconstrictor
    ? Math.min(tubetesAnestesico, vasoconstrictor.tubetes)
    : tubetesAnestesico;

  return {
    mgMaximo: round(mgMaximo),
    mlMaximo: round(mlMaximo),
    tubetes,
    mgPorTubete: round(mgPorTubete),
    vasoconstrictor,
  };
}

export function calcularDose(p: ParametrosCalculo): ResultadoCalculo {
  const erros = validarParametros(p);
  if (erros.length) {
    throw new Error(erros.join(" "));
  }
  const ap = p.medicamento.apresentacoes.find((a) => a.id === p.apresentacaoId)!;
  const mgPorDose = round(p.doseMgKg * p.pesoKg);
  const mgPorDia = round(mgPorDose * p.dosesPorDia);
  const mlPorDose = round(mgPorDose / ap.concentracaoMgMl);
  const mlPorDia = round(mlPorDose * p.dosesPorDia);
  const mgTotal = round(mgPorDia * p.duracaoDias);
  const mlTotal = round(mlPorDia * p.duracaoDias);

  const alertas: string[] = [];
  // alertas clínicos por idade
  if (p.idadeMeses !== undefined) {
    if (p.idadeMeses < 3) {
      alertas.push("Paciente com menos de 3 meses: confirmar posologia específica com fonte oficial.");
    }
    if (p.idadeMeses > 216) {
      alertas.push("Paciente maior de 18 anos: posologia pediátrica pode não ser adequada.");
    }
  }
  // verificação de dose máxima por dose (mg/kg)
  if (p.doseMgKg > p.medicamento.doseMgKgPorDose.max) {
    alertas.push("Dose por administração acima do máximo recomendado (mg/kg).");
  }
  // verificação de dose máxima diária (mg/kg/dia)
  const mgKgPorDia = (mgPorDia / p.pesoKg);
  if (mgKgPorDia > p.medicamento.doseMaxMgKgPorDia && p.medicamento.doseMaxMgKgPorDia > 0) {
    alertas.push("Dose diária (mg/kg) acima da dose máxima recomendada.");
  }
  if (p.medicamento.doseMaxMgPorDia && mgPorDia > p.medicamento.doseMaxMgPorDia) {
    alertas.push("Dose diária (mg) acima da dose máxima absoluta recomendada.");
  }
  if (p.duracaoDias > 14) {
    alertas.push("Duração prolongada: reavaliar necessidade e fonte oficial.");
  }
  if (p.pesoKg > 100) {
    alertas.push("Peso acima de 100 kg: confirmar se a posologia pediátrica é adequada.");
  }
  const dentroDoLimite = alertas.length === 0;

  return {
    medicamentoId: p.medicamento.id,
    apresentacaoId: p.apresentacaoId,
    doseMgKg: p.doseMgKg,
    mgPorDose,
    mgPorDia,
    mlPorDose,
    mlPorDia,
    dosesPorDia: p.dosesPorDia,
    duracaoDias: p.duracaoDias,
    mgTotal,
    mlTotal,
    alertas,
    dentroDoLimite,
  };
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function formatMl(n: number): string {
  return n.toFixed(2);
}

export function formatMg(n: number): string {
  return n.toFixed(2);
}