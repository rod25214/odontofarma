export type CategoriaMedicamento =
  | "Analgésicos"
  | "Antibióticos"
  | "Corticoides"
  | "Antissépticos e fluoretos"
  | "Anestésicos locais";

export interface Apresentacao {
  id: string;
  nome: string;
  concentracaoMgMl: number; // mg por mL
  unidade: string;
  observacao?: string;
}

export interface Vasoconstrictor {
  nome: string;
  concentracaoMgMl: number; // mg por mL no anestésico
  unidade?: string;
  doseMaxMgKg?: number;
  doseMaxMg?: number;
}

export interface Medicamento {
  id: string;
  nome: string;
  categoria: CategoriaMedicamento;
  principioAtivo: string;
  indicacao: string;
  doseMgKgPorDose: { min: number; max: number };
  doseMaxMgKgPorDia: number;
  doseMaxMgPorDia?: number;
  frequenciaPorDia: { min: number; max: number };
  apresentacoes: Apresentacao[];
  contraindicacoes: string[];
  observacoes: string[];
  referencia: string;
  validado: boolean;
  bulaUrl?: string;
  atualizadoEm?: string;
  vasoconstrictor?: Vasoconstrictor;
}

export interface DadosCrianca {
  nome: string;
  idadeMeses: number;
  pesoKg: number;
}

export interface ResultadoCalculo {
  medicamentoId: string;
  apresentacaoId: string;
  doseMgKg: number;
  mgPorDose: number;
  mgPorDia: number;
  mlPorDose: number;
  mlPorDia: number;
  dosesPorDia: number;
  duracaoDias: number;
  mgTotal: number;
  mlTotal: number;
  alertas: string[];
  dentroDoLimite: boolean;
}

export interface CalculoSalvo {
  id: string;
  criadoEm: string;
  crianca: DadosCrianca;
  medicamentoId: string;
  apresentacaoId: string;
  doseMgKg: number;
  dosesPorDia: number;
  duracaoDias: number;
  resultado: ResultadoCalculo;
}