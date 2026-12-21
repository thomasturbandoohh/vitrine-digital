import { ArrowLeft, BarChart3, Megaphone, MessageCircle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PainelLayout, type PanelPage } from "@/components/painel/PainelLayout";
import { Reveal } from "@/components/landing/Reveal";

const metadata: Record<
  "produtos" | "conversas" | "estatisticas" | "divulgacao",
  { title: string; phase: string; description: string; icon: typeof Package }
> = {
  produtos: {
    title: "Os seus produtos chegam na Fase 4",
    phase: "Fase 4",
    description: "Em breve poderá criar, organizar e gerir os artigos apresentados na sua vitrine.",
    icon: Package,
  },
  conversas: {
    title: "As conversas chegam na Fase 6",
    phase: "Fase 6",
    description: "Em breve poderá falar directamente com os compradores através da plataforma.",
    icon: MessageCircle,
  },
  estatisticas: {
    title: "As estatísticas chegam na Fase 8",
    phase: "Fase 8",
    description: "Em breve poderá acompanhar o desempenho da sua vitrine com dados reais.",
    icon: BarChart3,
  },
  divulgacao: {
    title: "A divulgação chega na Fase 8",
    phase: "Fase 8",
    description: "Em breve terá ferramentas para divulgar a sua loja e chegar a mais compradores.",
    icon: Megaphone,
  },
};
export function ComingSoonScreen({
  page,
}: {
  page: "produtos" | "conversas" | "estatisticas" | "divulgacao";
}) {
  const item = metadata[page];
  const Icon = item.icon;
  return (
    <PainelLayout currentPage={page as PanelPage}>
      <Reveal>
        <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
            <Icon className="size-7" />
          </span>
          <p className="mt-6 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            Em breve · {item.phase}
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold">{item.title}</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
          <Button className="mt-7" onClick={() => window.location.assign("/painel")}>
            <ArrowLeft /> Voltar ao painel
          </Button>
        </div>
      </Reveal>
    </PainelLayout>
  );
}
