import {
  ArrowRight,
  Check,
  CheckCheck,
  Heart,
  Link2,
  Lock,
  MessageCircle,
  Send,
} from "lucide-react";
import { useState } from "react";
import type { CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { stores } from "@/data/catalog";
import { useRegion } from "@/hooks/use-region";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { cn } from "@/lib/utils";

import { ProductImage, StoreAvatar } from "./primitives";
import { Reveal } from "./Reveal";
import { scrollToSection } from "./scroll";

const store = stores[0];

const highlights = [
  "Conversa direta com o comprador",
  "Link exclusivo da loja",
  "Sem checkout tradicional",
];

function StoreMockup() {
  const { price } = useRegion();
  return (
    <div className="overflow-hidden rounded-t-3xl border border-b-0 border-border bg-card shadow-float sm:rounded-t-[1.75rem]">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <div className="hidden gap-1.5 sm:flex" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="mx-auto flex min-w-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">
            {site.storeUrlBase}/{store.slug}
          </span>
        </div>
        <div className="hidden w-12 sm:block" />
      </div>

      <img
        src={store.cover}
        alt={`Capa da vitrine ${store.name}`}
        width={1440}
        height={960}
        fetchPriority="high"
        className="h-32 w-full object-cover sm:h-52"
      />

      <div className="px-4 pb-5 sm:px-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <div className="flex min-w-0 items-end gap-3">
            <StoreAvatar
              initials={store.initials}
              tone={store.tone}
              className="-mt-7 size-14 text-sm ring-4 ring-card sm:size-16"
            />
            <div className="min-w-0 pb-0.5 text-left">
              <p className="truncate font-display text-base font-bold sm:text-lg">{store.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {store.category} · {store.location}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 pb-0.5">
            <Button
              size="sm"
              aria-label="Conversar"
              className="px-2.5 sm:px-3.5"
              onClick={() => scrollToSection("chat")}
            >
              <MessageCircle />
              <span className="hidden sm:inline">Conversar</span>
            </Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
          {store.products.map((product) => (
            <div key={product.id} className="min-w-0 text-left">
              <ProductImage
                src={product.image}
                alt={product.name}
                eager
                className="rounded-xl sm:rounded-2xl"
              />
              <p className="mt-2 truncate text-xs font-medium sm:text-sm">{product.name}</p>
              <p className="truncate text-xs text-muted-foreground">{price(product.price)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const chatMessages = [
  { from: "buyer", text: "Olá! O vestido de linho ainda está disponível em M?" },
  { from: "seller", text: "Olá, Marta! Sim, temos em M e L." },
  { from: "buyer", text: "Perfeito, quero reservar um." },
] as const;

function ChatPreviewCard({ className }: { className?: string }) {
  return (
    <div className={cn("glass rounded-3xl p-4 text-left", className)}>
      <div className="flex items-center gap-2.5">
        <StoreAvatar initials={store.initials} tone={store.tone} className="size-9" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{store.name}</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-sage" />
            Online agora
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {chatMessages.map((message, index) => (
          <div
            key={message.text}
            style={{ "--msg-delay": `${900 + index * 900}ms` } as CSSProperties}
            className={cn(
              "message-in max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-snug",
              message.from === "buyer"
                ? "self-end rounded-br-md bg-foreground text-background"
                : "self-start rounded-bl-md bg-card text-foreground shadow-soft",
            )}
          >
            {message.text}
            {message.from === "buyer" ? (
              <CheckCheck
                className="-mb-0.5 ml-1.5 inline size-3.5 text-sage-light"
                aria-label="Lida"
              />
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-full bg-card/80 py-1.5 pl-3.5 pr-1.5 text-xs text-muted-foreground">
        <span className="flex-1 truncate">Escreva uma mensagem…</span>
        <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-background">
          <Send className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function FloatingProductCard() {
  const { price } = useRegion();
  const [liked, setLiked] = useState(true);
  const product = store.products[1];
  return (
    <div className="glass w-52 rounded-3xl p-2.5 text-left">
      <div className="relative">
        <ProductImage src={product.image} alt={product.name} eager className="rounded-2xl" />
        <button
          type="button"
          aria-label={liked ? "Remover dos favoritos" : "Guardar nos favoritos"}
          aria-pressed={liked}
          onClick={() => setLiked((value) => !value)}
          className="absolute right-2 top-2 flex size-8 cursor-pointer items-center justify-center rounded-full bg-card/85 text-foreground transition-transform hover:scale-105 active:scale-95"
        >
          <Heart className={cn("size-4 transition-colors", liked && "fill-sage text-sage")} />
        </button>
      </div>
      <div className="px-1.5 pb-1 pt-2.5">
        <p className="truncate text-sm font-semibold">{product.name}</p>
        <p className="text-xs text-muted-foreground">{price(product.price)}</p>
      </div>
    </div>
  );
}

function HeroVisual() {
  const ref = useScrollProgress<HTMLDivElement>(1, 1);
  const shift = (px: number): CSSProperties => ({
    transform: `translate3d(0, calc(var(--p, 0.2) * ${px}px), 0)`,
  });

  return (
    <div className="container-page mt-12 sm:mt-16">
      <Reveal delay={200}>
        <div ref={ref} className="relative">
          <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-b from-sand to-sand-deep/70 px-3 pt-8 sm:rounded-[2.75rem] sm:px-10 sm:pt-14">
            <div
              aria-hidden="true"
              className="absolute -left-24 top-10 size-80 rounded-full bg-sage-light/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -right-20 bottom-0 size-96 rounded-full bg-card/70 blur-3xl"
            />
            <div className="relative mx-auto max-w-[40rem] lg:-mb-6">
              <StoreMockup />
            </div>
            {/* Composição mobile: a conversa sobrepõe-se à base da vitrine. */}
            <div className="relative z-10 -mt-24 pb-4 lg:hidden">
              <ChatPreviewCard className="ml-auto w-[min(100%,19rem)]" />
            </div>
          </div>

          {/* Composição desktop: cartões flutuantes com profundidade. */}
          <div className="absolute left-3 top-28 hidden lg:block xl:left-8" style={shift(-50)}>
            <div className="float-slow">
              <FloatingProductCard />
            </div>
          </div>
          <div className="absolute bottom-24 left-10 hidden lg:block xl:left-16" style={shift(-90)}>
            <div className="float-slow" style={{ "--float-delay": "-3s" } as CSSProperties}>
              <div className="glass flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-sm">
                <span className="flex size-8 items-center justify-center rounded-full bg-sage text-primary-foreground">
                  <Link2 className="size-4" />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-xs text-muted-foreground">Link exclusivo</span>
                  <span className="block font-medium">/{store.slug}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="absolute bottom-12 right-2 hidden lg:block xl:right-6" style={shift(-70)}>
            <div className="float-slow" style={{ "--float-delay": "-5s" } as CSSProperties}>
              <ChatPreviewCard className="w-64" />
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export function Hero() {
  return (
    <section id="inicio" className="relative pt-28 sm:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-linear-to-b from-sand/70 via-background to-background"
      />
      <div className="container-page text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 py-1.5 text-xs font-medium text-muted-foreground sm:text-[13px]">
            <span className="size-1.5 rounded-full bg-sage" />
            Vitrines digitais para Angola, Portugal e Brasil
          </span>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="mx-auto mt-6 max-w-4xl text-[2.5rem] font-bold leading-[1.04] sm:text-6xl lg:text-[4.5rem]">
            Crie a sua vitrine digital.{" "}
            <span className="text-sage">Conecte-se com novos clientes.</span>
          </h1>
        </Reveal>
        <Reveal delay={160}>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Apresente os seus produtos, construa a identidade do seu negócio e converse diretamente
            com compradores através de uma experiência de comércio digital simples e profissional.
          </p>
        </Reveal>
        <Reveal delay={240}>
          <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
            <Button size="xl" onClick={() => window.location.assign("/criar-conta?tipo=vendedor")}>
              Criar minha vitrine
              <ArrowRight />
            </Button>
            <Button size="xl" variant="outline" onClick={() => scrollToSection("vitrines")}>
              Explorar vitrines
            </Button>
          </div>
          <ul className="mt-7 flex flex-col items-center gap-x-6 gap-y-2 text-sm text-muted-foreground sm:flex-row sm:justify-center">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check className="size-4 text-sage" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <HeroVisual />
    </section>
  );
}
