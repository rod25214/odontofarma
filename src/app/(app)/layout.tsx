"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Onboarding } from "@/components/onboarding";
import { OnboardingMobile } from "@/components/onboarding-mobile";
import { ConsentGate } from "@/components/consent-gate";
import { ProductTour, TOUR_MENU_EVENT } from "@/components/product-tour";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tourMenu, setTourMenu] = useState(false);

  useEffect(() => {
    const aoMenuDoTour = (evento: Event) => {
      const detalhe = (evento as CustomEvent<{ open?: boolean }>).detail;
      const abrir = Boolean(detalhe?.open);
      setTourMenu(abrir);
      setOpen(abrir);
    };
    window.addEventListener(TOUR_MENU_EVENT, aoMenuDoTour);
    return () => window.removeEventListener(TOUR_MENU_EVENT, aoMenuDoTour);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-muted/40">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:w-72 lg:flex-col border-r border-border/70 bg-card/95 backdrop-blur-xl">
        <AppSidebar />
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-3">
            <Sheet
              open={open}
              onOpenChange={(aberto) => {
                setOpen(aberto);
                if (!aberto) setTourMenu(false);
              }}
              modal={!tourMenu}
              disablePointerDismissal={tourMenu}
            >
              <SheetTrigger
                render={
                  <Button
                    data-tour="tour-menu"
                    aria-label="Abrir menu"
                    variant="ghost"
                    size="icon"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <AppSidebar onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <Image
              src="/Icon.png"
              alt="Logo OdontoFarma"
              width={36}
              height={36}
              className="size-9 shrink-0 rounded-xl object-contain"
            />
            <div>
              <p className="text-sm font-semibold text-primary">OdontoFarma</p>
              <p className="text-xs text-muted-foreground">Farmacologia odontopediátrica</p>
            </div>
          </div>
        </header>

        <main className="w-full px-4 pt-6 pb-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <ProductTour />
      <Onboarding />
      <OnboardingMobile />
      <ConsentGate />
    </div>
  );
}
