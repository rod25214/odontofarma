"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import {
  aceiteEstaAtual,
  carregarAceitesDoSupabase,
  lerAceiteLocal,
  registrarAceite,
  sincronizarAceiteLocal,
} from "@/lib/legal";

/**
 * Tela de aceite de privacidade, termos de uso e cookies.
 *
 * - Sem login: não bloqueia (a tela de login cuida do acesso).
 * - Com login: confere o Supabase primeiro. Se o aceite atual já existe,
 *   não mostra de novo. Se não existe, mostra a tela e só libera o app
 *   depois do aceite, que fica salvo no Supabase com data e versão.
 * - Sem rede ou sem tabela: usa a reserva local do aparelho.
 */
export function ConsentGate() {
  const { user, loading } = useAuth();
  const [verificando, setVerificando] = useState(true);
  const [precisaAceitar, setPrecisaAceitar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, setPendente] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setPrecisaAceitar(false);
      setVerificando(false);
      return;
    }
    let cancelado = false;
    setVerificando(true);
    (async () => {
      // Aceite só no aparelho: tenta enviar agora, sem bloquear o uso.
      if (aceiteEstaAtual(lerAceiteLocal()?.aceites)) {
        setPrecisaAceitar(false);
        setVerificando(false);
        const okRemoto = await carregarAceitesDoSupabase();
        if (cancelado) return;
        if (okRemoto && aceiteEstaAtual(okRemoto)) { setPendente(false); return; }
        if (!okRemoto) {
          const sincronizou = await sincronizarAceiteLocal().catch(() => false);
          if (cancelado) return;
          setPendente(!sincronizou);
          return;
        }
        // Remoto existe mas desatualizado: cai para a tela de aceite abaixo.
        setPrecisaAceitar(true);
        setVerificando(false);
        return;
      }
      const remoto = await carregarAceitesDoSupabase();
      if (cancelado) return;
      if (remoto) {
        setPrecisaAceitar(!aceiteEstaAtual(remoto));
        if (aceiteEstaAtual(remoto)) {
          try {
            const agora = new Date().toISOString();
            const atual = lerAceiteLocal();
            if (!atual || !aceiteEstaAtual(atual.aceites)) {
              window.localStorage.setItem(
                "odontofarma:aceite:v1",
                JSON.stringify({ version: 1, aceitosEm: agora, aceites: remoto, origem: "app" })
              );
            }
          } catch {
            // reserva local é opcional
          }
        }
      } else {
        const local = lerAceiteLocal();
        setPrecisaAceitar(!aceiteEstaAtual(local?.aceites));
      }
      if (!cancelado) setVerificando(false);
    })();
    return () => {
      cancelado = true;
    };
  }, [user, loading]);

  async function aceitar() {
    setSalvando(true);
    setErro(null);
    const { ok, local } = await registrarAceite();
    setSalvando(false);
    if (!ok && !local) {
      setErro("Não consegui salvar seu aceite. Confira a conexão e toque em Aceitar de novo.");
      return;
    }
    setPendente(!ok);
    setPrecisaAceitar(false);
  }

  if (!user || verificando) return null;

  if (precisaAceitar) {
  const linkCls = "text-primary underline underline-offset-2 hover:no-underline";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-titulo"
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <ShieldCheck className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 id="consent-titulo" className="text-lg font-semibold tracking-tight">
              Privacidade, termos e cookies
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Para usar o OdontoFarma, leia e aceite os textos abaixo. Seu aceite fica salvo na
              sua conta, com data e versão.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 text-sm leading-relaxed">
          <p>
            <Link href="/privacidade" target="_blank" rel="noopener noreferrer" className={linkCls}>
              Política de Privacidade
            </Link>{" "}
            — como tratamos seus dados da conta Google e os dados que você salva no app, e como
            pedir a exclusão de tudo.
          </p>
          <p>
            <Link href="/termos" target="_blank" rel="noopener noreferrer" className={linkCls}>
              Termos de Uso
            </Link>{" "}
            — regras de uso, finalidade educacional e limites do app.
          </p>
          <p>
            <strong className="font-medium text-foreground">Cookies e armazenamento local.</strong>{" "}
            Usamos um cookie de login (sessão) e guardamos no aparelho o tema, o tutorial e o
            registro deste aceite para o app funcionar. Sem aceitar, não liberamos o acesso.
          </p>
        </div>

        {erro ? (
          <p role="alert" className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {erro}
          </p>
        ) : null}

        <Button type="button" onClick={aceitar} disabled={salvando} className="mt-4 w-full" size="lg">
          {salvando ? "Salvando aceite…" : "Li, entendi e aceito"}
        </Button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Ao aceitar, você concorda com a Política de Privacidade e os Termos de Uso atuais.
        </p>
      </div>
    </div>
  );
  }

  if (pendente) {
    return (
      <button
        type="button"
        onClick={() => setPendente(false)}
        className="fixed inset-x-3 bottom-3 z-[110] mx-auto flex max-w-md items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-left text-xs text-muted-foreground shadow-lg"
        aria-label="Ignorar aviso de aceite pendente"
      >
        <ShieldCheck className="size-4 shrink-0 text-primary" />
        <span>
          Aceite salvo só neste aparelho por enquanto. Assim que der, ele vai para a sua conta
          sozinho — você não precisa aceitar de novo.
        </span>
      </button>
    );
  }

  return null;
}
