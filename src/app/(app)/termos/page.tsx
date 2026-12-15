import { TERMOS_VERSAO } from "@/lib/legal";

export default function TermosPage() {
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">Termos de Uso</h1>
      <p className="mt-1 text-sm text-muted-foreground">Versão {TERMOS_VERSAO}</p>

      <div className="mt-6 flex flex-col gap-6 text-sm leading-relaxed text-foreground">
        <section>
          <h2 className="text-base font-semibold">1. Finalidade</h2>
          <p className="mt-2">
            O OdontoFarma é uma ferramenta de apoio ao estudo e ao cálculo farmacológico em
            odontopediatria. Os dados exibidos são de referência educacional.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">2. Responsabilidade do usuário</h2>
          <p className="mt-2">
            Antes de prescrever, valide doses, apresentações e limites em fontes oficiais, como
            bulas e literatura vigente. Não utilize doses não validadas em prescrições reais. A
            decisão clínica é sempre do profissional responsável.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">3. Sua conta</h2>
          <p className="mt-2">
            Você entra com a sua conta Google e responde pelos dados salvos nela. Mantenha seu
            acesso seguro e não compartilhe sua sessão.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">4. Exclusão da conta</h2>
          <p className="mt-2">
            Você pode excluir sua conta e todos os dados do app a qualquer momento na página
            Perfil. A exclusão é definitiva e irreversível.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">5. Mudanças nestes termos</h2>
          <p className="mt-2">
            Se estes termos mudarem, a tela de aceite aparece de novo ao abrir o app e o novo
            aceite fica registrado na sua conta, com a nova versão e a data.
          </p>
        </section>
      </div>
    </article>
  );
}
