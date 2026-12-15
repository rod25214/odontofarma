import { describe, it, expect } from "vitest";
import { medicamentos } from "../medicamentos";
import { calcularDose, validarParametros } from "../calculos";

describe("calcularDose", () => {
  const med = medicamentos.find((m) => m.id === "paracetamol")!;
  const ap = med.apresentacoes[0]; // 200 mg/mL

  it("calcula paracetamol corretamente", () => {
    const r = calcularDose({
      medicamento: med,
      apresentacaoId: ap.id,
      pesoKg: 10,
      doseMgKg: 15,
      dosesPorDia: 4,
      duracaoDias: 3,
    });
    expect(r.mgPorDose).toBe(150);
    expect(r.mlPorDose).toBe(0.75);
    expect(r.mgPorDia).toBe(600);
    expect(r.mgTotal).toBe(1800);
    expect(r.dentroDoLimite).toBe(true);
  });

  it("alerta dose acima do limite", () => {
    const r = calcularDose({
      medicamento: med,
      apresentacaoId: ap.id,
      pesoKg: 100,
      doseMgKg: 15,
      dosesPorDia: 4,
      duracaoDias: 1,
    });
    expect(r.alertas.length).toBeGreaterThan(0);
  });

  it("lança erro com dados ausentes", () => {
    expect(() =>
      calcularDose({
        medicamento: med,
        apresentacaoId: ap.id,
        pesoKg: 0,
        doseMgKg: 15,
        dosesPorDia: 4,
        duracaoDias: 3,
      })
    ).toThrow();
  });

  it("validarParametros retorna erros", () => {
    const erros = validarParametros({
      medicamento: med,
      apresentacaoId: ap.id,
      pesoKg: -1,
      doseMgKg: 0,
      dosesPorDia: 0,
      duracaoDias: 0,
    });
    expect(erros.length).toBeGreaterThan(0);
  });

  it("amoxicilina mL por dose", () => {
    const m = medicamentos.find((x) => x.id === "amoxicilina")!;
    const a = m.apresentacoes[0];
    const r = calcularDose({
      medicamento: m,
      apresentacaoId: a.id,
      pesoKg: 20,
      doseMgKg: 25,
      dosesPorDia: 2,
      duracaoDias: 7,
    });
    expect(r.mgPorDose).toBe(500);
    expect(r.mlPorDose).toBe(10);
  });
});