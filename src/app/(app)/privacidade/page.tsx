import { PRIVACIDADE_VERSAO } from "@/lib/legal";

export default function PrivacidadePage() {
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight">Política de Privacidade</h1>
      <p className="mt-1 text-sm text-muted-foreground">Versão {PRIVACIDADE_VERSAO}</p>

      <div className="mt-6 flex flex-col gap-6 text-sm leading-relaxed text-foreground">
        <section>
          <h2 className="text-base font-semibold">1. O que coletamos</h2>
          <p className="mt-2">
            Ao entrar com o Google, guardamos apenas o identificador da conta, o e-mail, o nome e
            a foto, para manter sua sessão aberta. Os dados que você salva no app — perfil
            profissional, pacientes, cálculos, catálogo e respostas do onboarding — ficam no
            Supabase, vinculados à sua conta. Cada usuário só acessa os próprios dados.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">2. Para que usamos</h2>
          <p className="mt-2">
            Usamos esses dados somente para você entrar no app e usar os recursos salvos na sua
            conta. Não vendemos dados e não usamos as informações para anúncios.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">3. Cookies e armazenamento local</h2>
          <p className="mt-2">
            Usamos um cookie de sessão para manter o login e guardamos no aparelho o tema, o
            tutorial já visto e o registro de aceite desta política e dos Termos de Uso.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">4. Por quanto tempo</h2>
          <p className="mt-2">
            Seus dados ficam salvos enquanto sua conta existir no app. Você pode excluir tudo a
            qualquer momento na página Perfil, botão Excluir minha conta para sempre.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">5. Exclusão da conta</h2>
          <p className="mt-2">
            A exclusão apaga para sempre, do Supabase, seu perfil profissional, pacientes,
            cálculos, catálogo salvo, respostas do onboarding e registros de aceite, e encerra
            sua sessão neste aparelho. Ela não apaga sua conta do Google: para isso, acesse as
            configurações da sua Conta Google. Depois de excluir, não há como recuperar.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold">6. Seus direitos</h2>
          <p className="mt-2">
            Você pode acessar, corrigir e excluir seus dados no app, ou pedir informações pelo
            canal de suporte da instituição responsável pelo projeto.
          </p>
        </section>
      </div>
    </article>
  );
}
