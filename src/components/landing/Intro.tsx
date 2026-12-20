import { ArrowRight, Check, MessageCircle, Search, ShoppingBag, Store } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { stores } from "@/data/catalog";
import { useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { comingSoon } from "./coming-soon";
import { ProductImage, SectionHeading } from "./primitives";
import { Reveal } from "./Reveal";
import { scrollToSection } from "./scroll";

function AudiencePanel({
  tone,
  icon,
  label,
  title,
  text,
  points,
  action,
  children,
}: {
  tone: string;
  icon: ReactNode;
  label: string;
  title: string;
  text: string;
  points: string[];
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex h-full flex-col overflow-hidden rounded-[2rem] p-6 sm:p-9", tone)}>
      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-card/80 px-3 py-1.5 text-xs font-semibold">
        {icon}
        {label}
      </span>
      <h3 className="mt-5 text-2xl font-semibold leading-tight sm:text-[1.75rem]">{title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
      <ul className="mt-5 space-y-2.5 text-[15px]">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
              <Check className="size-3" strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-7">{action}</div>
      <div className="mt-8 flex-1">{children}</div>
    </div>
  );
}

function SellerVisual() {
  return (
    <div className="rounded-3xl bg-card p-4 shadow-soft sm:p-5">
      <p className="text-xs font-medium text-muted-foreground">Nome da loja</p>
      <div className="mt-1.5 rounded-xl border border-border px-3 py-2.5 text-sm font-medium">
        {stores[0].name}
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Cor de destaque</p>
          <div className="mt-2 flex gap-2" aria-hidden="true">
            <span className="size-6 rounded-full bg-sage ring-2 ring-sage ring-offset-2 ring-offset-card" />
            <span className="size-6 rounded-full bg-foreground" />
            <span className="size-6 rounded-full bg-sand-deep" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium">
          Vitrine publicada
          <span className="flex h-5 w-9 items-center justify-end rounded-full bg-sage p-0.5" aria-hidden="true">
            <span className="size-4 rounded-full bg-card" />
          </span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {stores[0].products.map((product) => (
          <ProductImage key={product.id} src={product.image} alt={product.name} className="rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function BuyerVisual() {
  const { price } = useRegion();
  const picks = [stores[1].products[0], stores[5].products[0]];
  return (
    <div className="rounded-3xl bg-card p-4 shadow-soft sm:p-5">
      <div className="flex items-center gap-2 rounded-full bg-secondary px-3.5 py-2.5 text-sm text-muted-foreground">
        <Search className="size-4 shrink-0" />
        <span className="truncate">Procurar produtos e lojas…</span>
      </div>
      <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto text-xs font-medium">
        {["Moda", "Tecnologia", "Beleza", "Casa"].map((category, index) => (
          <span
            key={category}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5",
              index === 0 ? "bg-foreground text-background" : "border border-border",
            )}
          >
            {category}
          </span>
        ))}
      </div>
      <ul className="mt-3 divide-y divide-border">
        {picks.map((product) => (
          <li key={product.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
            <ProductImage src={product.image} alt={product.name} className="size-12 rounded-xl" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="text-xs text-muted-foreground">{price(product.price)}</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1.5 text-xs font-medium text-sage-deep">
              <MessageCircle className="size-3.5" />
              Conversar
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Intro() {
  return (
    <section id="apresentacao" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow="Apresentação"
          title="O seu negócio merece mais espaço no digital."
          description="Qualquer vendedor pode criar uma vitrine própria, publicar produtos, personalizar a apresentação da loja e receber interessados através de conversas."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <AudiencePanel
              tone="bg-sand"
              icon={<Store className="size-3.5" />}
              label="Para vendedores"
              title="Crie e administre a sua loja digital."
              text="Monte a sua vitrine em poucos passos e mantenha tudo organizado num só lugar."
              points={[
                "Vitrine própria com a identidade do seu negócio",
                "Produtos, fotografias e variações sempre atualizados",
                "Interessados chegam por conversa, diretamente até si",
              ]}
              action={
                <Button onClick={() => comingSoon("Criar minha vitrine")}>
                  Criar minha vitrine
                  <ArrowRight />
                </Button>
              }
            >
              <SellerVisual />
            </AudiencePanel>
          </Reveal>
          <Reveal className="h-full" delay={120}>
            <AudiencePanel
              tone="bg-sage-soft"
              icon={<ShoppingBag className="size-3.5" />}
              label="Para compradores"
              title="Explore produtos e fale com quem vende."
              text="Descubra lojas e produtos por categoria e tire dúvidas antes de comprar."
              points={[
                "Vitrines de várias categorias num só lugar",
                "Pesquisa, filtros e favoritos para encontrar depressa",
                "Conversa direta com o vendedor, sem intermediários",
              ]}
              action={
                <Button variant="outline" onClick={() => scrollToSection("vitrines")}>
                  Explorar vitrines
                  <ArrowRight />
                </Button>
              }
            >
              <BuyerVisual />
            </AudiencePanel>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
