"use client";

import dynamic from "next/dynamic";
import { BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const PDFViewer = dynamic(() => import("@/components/pdf/pdf-viewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[480px] flex-col gap-3 p-4" aria-label="Carregando o PDF do TCC">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="min-h-0 w-full flex-1" />
    </div>
  ),
});

const TITULO_TCC =
  "Segurança medicamentosa em odontopediatria: desafios do cálculo farmacológico, riscos de erros de dosagem e desenvolvimento de uma ferramenta digital de apoio à formação acadêmica";

export default function TccPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <BookOpen className="size-6 text-primary" />
          TCC
        </h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Trabalho de Conclusão de Curso de Rodrigo Dantas dos Santos Junior — {TITULO_TCC}.
        </p>
      </header>

      <section
        aria-label="PDF do TCC"
        className="surface h-[calc(100dvh-220px)] min-h-[480px] overflow-hidden p-0 sm:h-[calc(100dvh-200px)]"
      >
        <PDFViewer
          src="/tcc-odonto.pdf"
          fileName="TCC_Odontopediatria_OdontoFarma.pdf"
          showDownload
          showUpload={false}
          showRotateControls={false}
        />
      </section>
    </div>
  );
}
