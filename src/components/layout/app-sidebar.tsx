"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calculator,
  Pill,
  FileText,
  History,
  User,
  Users,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/components/auth-provider";
import { abrirOnboarding } from "@/components/onboarding";
import { abrirOnboardingMobile } from "@/lib/onboarding";
import { InstallAppButton } from "@/components/install-app";

const items = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, description: "Visão geral" },
  { href: "/calculadora", label: "Calculadora", icon: Calculator, description: "Doses e volumes" },
  { href: "/catalogo", label: "Catálogo", icon: Pill, description: "Medicamentos" },
  { href: "/receitas", label: "Receitas", icon: FileText, description: "Prescrições" },
  { href: "/historico", label: "Histórico", icon: History, description: "Cálculos salvos" },
  { href: "/estudo", label: "Estudo", icon: GraduationCap, description: "Casos interativos" },
  { href: "/tcc", label: "TCC", icon: BookOpen, description: "Trabalho de conclusão" },
];

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/70 px-5 py-6">
        <div className="flex items-center gap-3">
          <Image
            src="/Icon.png"
            alt="Logo OdontoFarma"
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-2xl object-contain shadow-md"
          />
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-foreground">OdontoFarma</h1>
            <p className="truncate text-xs text-muted-foreground">Farmacologia odontopediátrica</p>
          </div>
        </div>
      </div>

      <nav data-tour="nav-menu" className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">Menu</p>
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              data-tour={`nav-${item.href === "/" ? "dashboard" : item.href.slice(1)}`}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                active
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-foreground hover:bg-muted/80"
              )}
            >
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg transition-colors",
                  active ? "bg-white/15" : "bg-muted text-primary group-hover:bg-primary/10"
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-tight">{item.label}</span>
                <span
                  className={cn(
                    "block text-xs leading-tight",
                    active ? "text-primary-foreground/80" : "text-muted-foreground"
                  )}
                >
                  {item.description}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/70 p-4 flex flex-col gap-3">
        <div className="rounded-xl border border-border/70 bg-muted/30 p-3 text-xs">
          <p className="mb-2 text-muted-foreground">
            Conta Google: {user ? "conectada" : "não conectada"}
          </p>
          {user ? (
            <div className="flex flex-col gap-2">
              <Link
                href="/perfil"
                onClick={onNavigate}
                className="group flex items-center gap-2 rounded-lg -mx-1 px-1 py-1 text-left transition-colors hover:bg-muted/60"
                aria-label="Abrir perfil"
              >
                {user.picture ? (
                  <Image
                    src={user.picture}
                    alt=""
                    width={24}
                    height={24}
                    className="size-6 shrink-0 rounded-full object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                    {(user.name || user.email || "?").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium group-hover:text-primary">
                    {user.name || user.email}
                  </span>
                  {user.name ? (
                    <span className="block truncate text-muted-foreground">{user.email}</span>
                  ) : null}
                </span>
                <User className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="text-left text-muted-foreground hover:text-foreground"
              >
                Sair
              </button>
            </div>
          ) : (
            <Link href="/login" className="font-medium text-primary hover:underline" onClick={onNavigate}>
              Entrar / Criar conta
            </Link>
          )}
        </div>
        <InstallAppButton compact />
        <button
          type="button"
          data-tour="rever-tutorial"
          onClick={() => {
            abrirOnboardingMobile();
            abrirOnboarding();
            onNavigate?.();
          }}
          className="flex h-8 w-full items-center justify-start gap-2 rounded-md border border-border bg-background px-2.5 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
        >
          <Sparkles className="size-4" />
          Rever tutorial
        </button>
        <ThemeToggle />
        <div className="rounded-2xl border border-amber-900/40 bg-amber-950/40 p-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <p className="text-xs leading-relaxed text-amber-200">
              Dados de referência educacional. Valide com fontes oficiais antes de prescrever.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
