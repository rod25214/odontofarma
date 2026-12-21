"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export default function PerfilPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  async function excluirConta() {
    setExcluindo(true);
    setErro(null);
    try {
      const res = await fetch("/api/data/conta", { method: "DELETE", cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErro(data.error || "Não foi possível excluir a conta. Tente de novo.");
        setExcluindo(false);
        return;
      }
      try {
        for (const key of [
          "odontofarma:onboarding:v1",
          "odontofarma:onboarding-mobile:v1",
          "odontofarma:tour:v1",
          "odontofarma:aceite:v1",
          "odontofarma:theme",
        ]) {
          window.localStorage.removeItem(key);
        }
      } catch {
        // reserva local é opcional
      }
      window.location.href = "/login";
    } catch {
      setErro("Não foi possível excluir a conta. Confira a conexão e tente de novo.");
      setExcluindo(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Carregando perfil…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">Perfil</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Sua conta Google e os dados que o OdontoFarma guarda para você.
      </p>

      <section className="surface mt-6 p-5">
        <div className="flex items-center gap-4">
          {user.picture ? (
            <Image
              src={user.picture}
              alt="Foto da conta Google"
              width={56}
              height={56}
              className="size-14 rounded-full object-cover"
              unoptimized
            />
          ) : (
            <span className="flex size-14 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
              {(user.name || user.email || "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-base font-semibold">{user.name || "Usuário"}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground">Login com a conta Google</p>
          </div>
        </div>
      </section>

      <section className="surface mt-4 p-5">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <ShieldCheck className="size-4 text-primary" /> Privacidade e termos
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Leia os textos que você aceitou ao abrir o app. Seu aceite, com data e versão, fica
          registrado na sua conta.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/privacidade" />}>
            Política de Privacidade
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/termos" />}>
            Termos de Uso
          </Button>
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-destructive/40 bg-destructive/5 p-5">
        <h2 className="flex items-center gap-2 text-base font-semibold text-destructive">
          <AlertTriangle className="size-4" /> Zona de perigo
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Excluir a conta apaga <strong className="text-foreground">para sempre</strong> todos os
          seus dados no OdontoFarma: perfil profissional, pacientes, cálculos, catálogo salvo,
          respostas do onboarding e registros de aceite. Também encerra seu login neste aparelho.
          Isso <strong className="text-foreground">não</strong> apaga sua conta do Google.
        </p>
        <p className="mt-1 text-sm font-medium text-destructive">
          Depois de excluir, não tem como recuperar.
        </p>

        {erro ? (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {erro}
          </p>
        ) : null}

        {!confirmando ? (
          <Button
            type="button"
            variant="destructive"
            className="mt-4"
            onClick={() => {
              setErro(null);
              setConfirmando(true);
            }}
          >
            <Trash2 data-icon="inline-start" /> Excluir minha conta para sempre
          </Button>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            <p className="text-sm font-medium">
              Tem certeza? Não dá para desfazer. Toque em Excluir para confirmar.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="destructive"
                onClick={excluirConta}
                disabled={excluindo}
              >
                {excluindo ? "Excluindo…" : "Sim, excluir tudo para sempre"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmando(false)}
                disabled={excluindo}
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
