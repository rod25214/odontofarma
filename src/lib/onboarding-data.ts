import type { LucideIcon } from "lucide-react";

export type OpcaoPergunta = {
  id: string;
  label: string;
  desc?: string;
  badge?: string;
  icon: LucideIcon;
};

export type Pergunta = {
  key: "perfil" | "como" | "dificuldade" | "frequencia" | "hoje" | "recursos" | "ack";
  title: string;
  hint?: string;
  multi?: boolean;
  notice?: boolean;
  options: OpcaoPergunta[];
};
