import {
  BadgeCheck,
  BarChart3,
  CheckCheck,
  Heart,
  Images,
  Link2,
  Megaphone,
  MessageSquareText,
  MessagesSquare,
  Package,
  Palette,
  Send,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { stores } from "@/data/catalog";
import { useInView } from "@/hooks/use-in-view";
import { useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { ProductImage, SectionHeading, StoreAvatar } from "./primitives";
import { Reveal } from "./Reveal";

function FeatureTitle({
  icon: Icon,
  title,
  text,
  inverse = false,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  inverse?: boolean;
}) {
  return (
    <div>
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-xl",
          inverse ? "bg-background/10 text-background" : "bg-sand text-foreground",
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <h3 className="mt-4 text-xl font-semibold leading-snug">{title}</h3>
      <p
        className={cn(
          "mt-2 text-[15px] leading-relaxed",
          inverse ? "text-background/70" : "text-muted-foreground",
        )}
      >
        {text}
      </p>
    </div>
  );
}

function BentoCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "h-full overflow-hidden rounded-[1.75rem] border border-border bg-card p-6 transition-shadow duration-300 hover:shadow-soft sm:p-7",
        className,
      )}
    >
      {children}
    </div>
  );
}

function StorefrontVisual() {
  const store = stores[5];
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background">
      <img
        src={store.cover}
        alt={`Capa da vitrine ${store.name}`}
        width={1440}
        height={960}
        loading="lazy"
        decoding="async"
        className="h-28 w-full object-cover"
      />
      <div className="p-3.5">
        <div className="flex items-center gap-2.5">
          <StoreAvatar initials={store.initials} tone={store.tone} className="-mt-8 size-11 ring-4 ring-background" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{store.name}</p>
            <p className="truncate text-xs text-muted-foreground">{store.category}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {store.products.map((product) => (
            <ProductImage key={product.id} src={product.image} alt={product.name} className="rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatVisual() {
  const { price } = useRegion();
  const store = stores[5];
  const product = store.products[1];
  return (
    <div className="flex flex-1 flex-col justify-end gap-2 rounded-2xl border border-background/10 bg-background/5 p-4 text-[13px] leading-snug">
      <div className="mb-auto flex items-center gap-2.5 border-b border-background/10 pb-3">
        <StoreAvatar initials={store.initials} tone={store.tone} className="size-8" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{store.name}</p>
          <p className="flex items-center gap-1.5 text-xs text-background/60">
            <span className="size-1.5 rounded-full bg-sage-light" />
            Online agora
          </p>
        </div>
      </div>
      <p className="mt-4 max-w-[85%] self-start rounded-2xl rounded-bl-md bg-background/10 px-3 py-2">
        Bom dia! Ainda tem o candeeiro de mesa?
      </p>
      <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-background px-3 py-2 text-foreground">
        Bom dia! Sim, tenho duas unidades.
        <CheckCheck className="-mb-0.5 ml-1.5 inline size-3.5 text-sage" aria-label="Lida" />
      </p>
      <div className="grid w-[85%] grid-cols-[auto_minmax(0,1fr)] items-center gap-3 self-end rounded-2xl rounded-br-md bg-background p-2 text-foreground">
        <ProductImage src={product.image} alt={product.name} className="size-12 rounded-xl" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{product.name}</p>
          <p className="text-xs text-muted-foreground">{price(product.price)}</p>
        </div>
      </div>
      <p className="max-w-[85%] self-start rounded-2xl rounded-bl-md bg-background/10 px-3 py-2">
        Ótimo, fico com um.
      </p>
      <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-background px-3 py-2 text-foreground">
        Combinado, fica reservado para si.
        <CheckCheck className="-mb-0.5 ml-1.5 inline size-3.5 text-sage" aria-label="Lida" />
      </p>
      <div className="mt-2 flex items-center gap-2 rounded-full bg-background/10 py-1.5 pl-3.5 pr-1.5 text-xs text-background/60">
        <span className="flex-1 truncate">Escreva uma mensagem…</span>
        <span className="flex size-7 items-center justify-center rounded-full bg-background text-foreground">
          <Send className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function ProductsVisual() {
  const { price } = useRegion();
  const rows = [
    { product: stores[3].products[0], status: "Publicado" },
    { product: stores[3].products[1], status: "Publicado" },
    { product: stores[3].products[2], status: "Rascunho" },
  ];
  return (
    <ul className="divide-y divide-border rounded-2xl border border-border bg-background px-3">
      {rows.map(({ product, status }) => (
        <li key={product.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
          <ProductImage src={product.image} alt={product.name} className="size-9 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{product.name}</p>
            <p className="text-xs text-muted-foreground">{price(product.price)}</p>
          </div>
          <span
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-medium",
              status === "Publicado" ? "bg-sage-soft text-sage-deep" : "bg-secondary text-muted-foreground",
            )}
          >
            {status}
          </span>
        </li>
      ))}
    </ul>
  );
}

const bars = [38, 52, 44, 68, 58, 82, 96];
const days = ["S", "T", "Q", "Q", "S", "S", "D"];

function StatsVisual() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="rounded-2xl border border-border bg-background p-4">
      <p className="text-xs text-muted-foreground">Visitas à vitrine · exemplo</p>
      <div className="mt-3 flex h-24 items-end gap-2" aria-hidden="true">
        {bars.map((height, index) => (
          <div key={index} className="flex h-full flex-1 flex-col justify-end gap-1.5">
            <span
              className={cn(
                "block origin-bottom rounded-md transition-transform duration-700 ease-out",
                index === bars.length - 1 ? "bg-sage" : "bg-sand-deep",
              )}
              style={
                {
                  height: `${height}%`,
                  transform: inView ? "scaleY(1)" : "scaleY(0.1)",
                  transitionDelay: `${index * 70}ms`,
                } as CSSProperties
              }
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2 text-center text-[10px] text-muted-foreground" aria-hidden="true">
        {days.map((day, index) => (
          <span key={index} className="flex-1">
            {day}
          </span>
        ))}
      </div>
    </div>
  );
}

const moreFeatures: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Palette, title: "Personalização de lojas", text: "Capa, cores e apresentação com a identidade da sua marca." },
  { icon: Images, title: "Fotografias e variações", text: "Várias imagens, tamanhos e cores por produto." },
  { icon: MessageSquareText, title: "Mensagens personalizadas", text: "Respostas prontas para as perguntas mais comuns." },
  { icon: Heart, title: "Favoritos", text: "Os compradores guardam lojas e produtos para voltar depois." },
  { icon: SlidersHorizontal, title: "Pesquisa e filtros", text: "Encontrar produtos por categoria, preço e região." },
  { icon: BadgeCheck, title: "Perfis comerciais", text: "Informações do negócio claras e fáceis de consultar." },
  { icon: Link2, title: "Links exclusivos de lojas", text: "Um endereço próprio para partilhar onde quiser." },
  { icon: Megaphone, title: "Ferramentas de divulgação", text: "Leve a sua vitrine às redes sociais e a novos clientes." },
];

export function Features() {
  return (
    <section id="funcionalidades" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow="Funcionalidades"
          title="Tudo o que a sua loja precisa, sem complicar."
          description="Ferramentas pensadas para apresentar bem os seus produtos e aproximar quem vende de quem compra."
        />

        <div className="mt-12 grid gap-4 lg:grid-cols-6">
          <Reveal className="lg:col-span-4">
            <BentoCard className="grid items-center gap-6 sm:grid-cols-2">
              <FeatureTitle
                icon={Store}
                title="Criação de vitrines digitais"
                text="Uma loja própria, com capa, perfil e produtos organizados, pronta a receber visitas em qualquer ecrã."
              />
              <StorefrontVisual />
            </BentoCard>
          </Reveal>
          <Reveal className="lg:col-span-2 lg:row-span-2" delay={100}>
            <BentoCard className="flex flex-col justify-between gap-8 border-foreground bg-foreground text-background">
              <FeatureTitle
                inverse
                icon={MessagesSquare}
                title="Chat entre compradores e vendedores"
                text="Dúvidas, fotografias e produtos partilhados numa conversa direta. É aqui que os negócios se fecham."
              />
              <ChatVisual />
            </BentoCard>
          </Reveal>
          <Reveal className="lg:col-span-2" delay={60}>
            <BentoCard className="flex flex-col justify-between gap-6">
              <FeatureTitle
                icon={Package}
                title="Gestão de produtos"
                text="Publique, edite e organize o seu catálogo."
              />
              <ProductsVisual />
            </BentoCard>
          </Reveal>
          <Reveal className="lg:col-span-2" delay={140}>
            <BentoCard className="flex flex-col justify-between gap-6">
              <FeatureTitle
                icon={BarChart3}
                title="Estatísticas comerciais"
                text="Acompanhe visitas, conversas e interesse."
              />
              <StatsVisual />
            </BentoCard>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {moreFeatures.map((feature, index) => (
            <li key={feature.title}>
              <Reveal delay={(index % 4) * 80} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 border-t border-border pt-6 lg:block">
                <feature.icon className="size-5 text-sage" strokeWidth={1.75} />
                <div>
                  <h3 className="text-base font-semibold lg:mt-4">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
