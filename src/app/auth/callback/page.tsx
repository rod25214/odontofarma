"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Concluindo login com o Google...");

  useEffect(() => {
    if (!supabase) {
      setMessage("Supabase não configurado.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const errorDescription = params.get("error_description") || params.get("error");
    if (errorDescription) {
      setMessage(`Não foi possível entrar: ${errorDescription}`);
      return;
    }

    let done = false;
    const finish = (target: string) => {
      if (done) return;
      done = true;
      router.replace(target);
    };

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) finish("/");
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setMessage(`Não foi possível entrar: ${error.message}`);
        return;
      }
      if (data.session) finish("/");
    });

    const timeout = window.setTimeout(() => {
      if (!done) {
        setMessage("O login não foi concluído. Volte e tente novamente.");
      }
    }, 10000);

    return () => {
      window.clearTimeout(timeout);
      listener.subscription.unsubscribe();
    };
  }, [router]);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-gray-900 p-6 text-center text-white">
      <Loader2 className="size-8 animate-spin text-blue-400" />
      <p className="max-w-sm text-sm text-gray-200">{message}</p>
      <a href="/login" className="text-sm font-semibold text-blue-400 hover:text-blue-300">
        Voltar para o login
      </a>
    </main>
  );
}
