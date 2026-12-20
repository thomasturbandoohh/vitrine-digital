import {
  BadgeCheck,
  Check,
  CheckCheck,
  Heart,
  MapPin,
  Paperclip,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Store as StoreIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { stores } from "@/data/catalog";
import type { Store } from "@/data/catalog";
import { useInView } from "@/hooks/use-in-view";
import { useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { comingSoon } from "./coming-soon";
import { ProductImage, SectionHeading, StoreAvatar } from "./primitives";
import { Reveal } from "./Reveal";
import { scrollToSection } from "./scroll";

/** Conversas de demonstração (vista do comprador). Não é um chat real. */
type Message = { from: "me" | "them"; time: string } & (
  | { kind: "text"; text: string }
  | { kind: "photo" }
  | { kind: "product" }
);

type Conversation = {
  store: Store;
  time: string;
  unread: number;
  preview: string;
  messages: Message[];
};

const conversations: [Conversation, ...Conversation[]] = [
  {
    store: stores[0],
    time: "10:06",
    unread: 0,
    preview: "Deixo aqui o produto para avançar…",
    messages: [
      { from: "me", time: "10:02", kind: "text", text: "Olá! Vi o vestido de linho na vossa vitrine. Ainda têm em M?" },
      { from: "them", time: "10:03", kind: "text", text: "Olá, Marta! Sim, temos em M e L. Envio-lhe uma fotografia." },
      { from: "them", time: "10:03", kind: "photo" },
      { from: "me", time: "10:05", kind: "text", text: "É mesmo este. Fazem entrega em {city}?" },
      { from: "them", time: "10:06", kind: "text", text: "Fazemos, sim. Deixo aqui o produto para avançar quando quiser." },
      { from: "them", time: "10:06", kind: "product" },
    ],
  },
  {
    store: stores[1],
    time: "09:41",
    unread: 0,
    preview: "Obrigada, vou pensar e já digo algo.",
    messages: [
      { from: "me", time: "09:36", kind: "text", text: "Bom dia! Os auscultadores sem fios têm garantia?" },
      { from: "them", time: "09:38", kind: "text", text: "Bom dia! Têm, sim. Pode levantar na loja ou receber em casa." },
      { from: "them", time: "09:38", kind: "product" },
      { from: "me", time: "09:41", kind: "text", text: "Obrigada, vou pensar e já digo algo." },
    ],
  },
  {
    store: stores[5],
    time: "Ontem",
    unread: 1,
    preview: "Temos este em terracota e outro em creme.",
    messages: [
      { from: "me", time: "18:20", kind: "text", text: "Olá! O vaso de cerâmica existe noutra cor?" },
      { from: "them", time: "18:24", kind: "photo" },
      { from: "them", time: "18:24", kind: "text", text: "Olá! Temos este em terracota e outro todo em creme." },
      { from: "them", time: "18:25", kind: "product" },
    ],
  },
  {
    store: stores[2],
    time: "Seg",
    unread: 0,
    preview: "Muito obrigada!",
    messages: [
      { from: "them", time: "15:10", kind: "text", text: "Olá! O seu sérum facial já está reservado." },
      { from: "them", time: "15:10", kind: "product" },
      { from: "me", time: "15:12", kind: "text", text: "Muito obrigada!" },
    ],
  },
];

function Bubble({
  message,
  store,
  bought,
  onBuy,
}: {
  message: Message;
  store: Store;
  bought: boolean;
  onBuy: () => void;
}) {
  const { price, city } = useRegion();
  const product = store.products[0];
  const mine = message.from === "me";

  const meta = (
    <span
      className={cn(
        "mt-1 flex items-center gap-1 text-[11px] text-muted-foreground",
        mine ? "justify-end" : "justify-start",
      )}
    >
      {message.time}
      {mine ? <CheckCheck className="size-3.5 text-sage" aria-label="Lida" /> : null}
    </span>
  );

  if (message.kind === "photo") {
    return (
      <div className="w-44 sm:w-52">
        <ProductImage src={product.image} alt={`Fotografia: ${product.name}`} className="rounded-2xl rounded-bl-md" />
        {meta}
      </div>
    );
  }

  if (message.kind === "product") {
    return (
      <div className="w-60 sm:w-64">
        <div className="rounded-2xl rounded-bl-md border border-border bg-card p-2.5 shadow-soft">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <ProductImage src={product.image} alt={product.name} className="size-14 rounded-xl" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Produto partilhado
              </p>
              <p className="truncate text-sm font-semibold">{product.name}</p>
              <p className="text-sm text-muted-foreground">{price(product.price)}</p>
            </div>
          </div>
          <Button
            variant={bought ? "secondary" : "sage"}
            size="sm"
            className="mt-2.5 w-full"
            disabled={bought}
            onClick={onBuy}
          >
            {bought ? <Check /> : <ShoppingBag />}
            {bought ? "Pedido enviado" : "Comprar"}
          </Button>
        </div>
        {meta}
      </div>
    );
  }

  return (
    <div className={cn("max-w-[82%] sm:max-w-[70%]", mine && "self-end")}>
      <p
        className={cn(
          "rounded-2xl px-3.5 py-2.5 text-sm leading-snug",
          mine
            ? "rounded-br-md bg-foreground text-background"
            : "rounded-bl-md bg-card text-foreground shadow-soft",
        )}
      >
        {message.text.replace("{city}", city)}
      </p>
      {meta}
    </div>
  );
}

function ChatMockup() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [replay, setReplay] = useState(0);
  const [bought, setBought] = useState<Record<string, boolean>>({});
  const [favourite, setFavourite] = useState<Record<string, boolean>>({});
  const { ref, inView } = useInView<HTMLDivElement>("0px 0px -25% 0px");
  const threadRef = useRef<HTMLDivElement>(null);

  const active = conversations[activeIndex] ?? conversations[0];
  const store = active.store;
  const isBought = bought[store.id] === true;
  const isFavourite = favourite[store.id] === true;

  useEffect(() => {
    if (!isBought) return;
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [isBought]);

  const select = (index: number) => {
    setActiveIndex(index);
    setReplay((value) => value + 1);
  };

  const restart = () => {
    setBought({});
    setReplay((value) => value + 1);
    threadRef.current?.scrollTo({ top: 0 });
  };

  const viewStore = () => {
    window.dispatchEvent(new CustomEvent("landing:select-store", { detail: store.id }));
    scrollToSection("vitrines");
  };

  return (
    <div ref={ref}>
      <div className="overflow-hidden rounded-3xl bg-background text-foreground shadow-float lg:grid lg:h-[37rem] lg:grid-cols-[17rem_minmax(0,1fr)_16rem]">
        {/* Lista de conversas */}
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <div className="hidden items-center justify-between px-5 pb-3 pt-5 lg:flex">
            <p className="font-display text-lg font-bold">Conversas</p>
            <span className="rounded-full bg-sage-soft px-2 py-0.5 text-xs font-medium text-sage-deep">
              {conversations.length}
            </span>
          </div>
          <div className="mx-4 mb-3 hidden items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs text-muted-foreground lg:flex">
            <Search className="size-3.5" />
            Procurar conversa…
          </div>
          <ul className="no-scrollbar flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-1 lg:overflow-visible lg:px-2 lg:pt-0">
            {conversations.map((conversation, index) => {
              const selected = index === activeIndex;
              return (
                <li key={conversation.store.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => select(index)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-left transition-colors lg:rounded-2xl lg:p-2.5",
                      selected ? "bg-foreground text-background lg:bg-secondary lg:text-foreground" : "bg-secondary hover:bg-sand lg:bg-transparent lg:hover:bg-secondary/70",
                    )}
                  >
                    <StoreAvatar
                      initials={conversation.store.initials}
                      tone={conversation.store.tone}
                      className="size-8 ring-2 ring-background lg:size-10 lg:ring-0"
                    />
                    <span className="min-w-0 lg:flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{conversation.store.name}</span>
                        <span className="hidden shrink-0 text-[11px] text-muted-foreground lg:block">
                          {conversation.time}
                        </span>
                      </span>
                      <span className="hidden items-center justify-between gap-2 lg:flex">
                        <span className="truncate text-xs text-muted-foreground">{conversation.preview}</span>
                        {conversation.unread > 0 && !selected ? (
                          <span className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-sage text-[10px] font-semibold text-primary-foreground">
                            {conversation.unread}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Conversa */}
        <div className="flex min-h-0 flex-col bg-secondary/60">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <StoreAvatar initials={store.initials} tone={store.tone} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{store.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-sage" />
                  Online agora
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={viewStore}>
              <StoreIcon />
              Ver vitrine
            </Button>
          </div>

          <div
            ref={threadRef}
            key={`${store.id}-${replay}`}
            aria-live="polite"
            className={cn(
              "flex h-[25rem] flex-col gap-3 overflow-y-auto px-4 py-5 lg:h-auto lg:min-h-0 lg:flex-1",
              !inView && "message-wait",
            )}
          >
            <p className="self-center rounded-full bg-background px-3 py-1 text-[11px] font-medium text-muted-foreground">
              Hoje
            </p>
            {active.messages.map((message, index) => (
              <div
                key={index}
                style={{ "--msg-delay": `${200 + index * 550}ms` } as CSSProperties}
                className="message-in flex flex-col"
              >
                <Bubble
                  message={message}
                  store={store}
                  bought={isBought}
                  onBuy={() => setBought((value) => ({ ...value, [store.id]: true }))}
                />
              </div>
            ))}
            {isBought ? (
              <>
                <p className="message-in self-center rounded-full bg-sage-soft px-3 py-1 text-center text-[11px] font-medium text-sage-deep">
                  Pedido enviado ao vendedor · demonstração
                </p>
                <div
                  className="message-in flex flex-col"
                  style={{ "--msg-delay": "500ms" } as CSSProperties}
                >
                  <Bubble
                    message={{
                      from: "them",
                      time: "agora",
                      kind: "text",
                      text: "Recebido! Combinamos o pagamento e a entrega aqui mesmo, na conversa.",
                    }}
                    store={store}
                    bought
                    onBuy={() => undefined}
                  />
                </div>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2 border-t border-border bg-background p-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Anexar fotografia"
              onClick={() => comingSoon("Envio de fotografias no chat")}
            >
              <Paperclip />
            </Button>
            <button
              type="button"
              onClick={() => comingSoon("Chat em tempo real")}
              className="h-10 min-w-0 flex-1 cursor-text truncate rounded-full bg-secondary px-4 text-left text-sm text-muted-foreground"
            >
              Escreva uma mensagem…
            </button>
            <Button size="icon" aria-label="Enviar mensagem" onClick={() => comingSoon("Chat em tempo real")}>
              <Send />
            </Button>
          </div>
        </div>

        {/* Perfil do vendedor */}
        <aside key={store.id} className="swap-in border-t border-border p-5 lg:border-l lg:border-t-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Perfil do vendedor
          </p>
          <div className="mt-4 flex items-center gap-3 lg:block">
            <StoreAvatar initials={store.initials} tone={store.tone} className="size-14 text-sm" />
            <div className="min-w-0 lg:mt-3">
              <p className="flex items-center gap-1.5 font-display text-base font-bold">
                <span className="truncate">{store.name}</span>
                <BadgeCheck className="size-4 shrink-0 text-sage" aria-label="Perfil comercial" />
              </p>
              <p className="text-sm text-muted-foreground">{store.category}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {store.location}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{store.description}</p>
          <div className="mt-4 grid max-w-xs grid-cols-3 gap-2">
            {store.products.map((product) => (
              <ProductImage key={product.id} src={product.image} alt={product.name} className="rounded-xl" />
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 w-full max-w-xs"
            aria-pressed={isFavourite}
            onClick={() => setFavourite((value) => ({ ...value, [store.id]: !isFavourite }))}
          >
            <Heart className={cn(isFavourite && "fill-sage text-sage")} />
            {isFavourite ? "Guardada nos favoritos" : "Guardar nos favoritos"}
          </Button>
        </aside>
      </div>

      <div className="mt-5 flex flex-col items-center justify-between gap-3 text-sm text-background/60 sm:flex-row">
        <p>Pré-visualização demonstrativa. Escolha uma conversa e experimente o botão Comprar.</p>
        <Button variant="outline-inverse" size="sm" onClick={restart}>
          <RotateCcw />
          Repetir demonstração
        </Button>
      </div>
    </div>
  );
}

export function ChatSection() {
  return (
    <section id="chat" className="py-4 sm:py-8">
      <div className="mx-auto w-full max-w-[82rem] px-3 sm:px-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-foreground px-4 py-14 text-background sm:rounded-[2.75rem] sm:px-10 sm:py-20 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-sage/25 blur-3xl"
          />
          <div className="relative">
            <SectionHeading
              inverse
              eyebrow="Chat e compras"
              title="Mais do que apresentar produtos. Criar conexões."
              description="Os compradores descobrem os produtos e iniciam uma conversa diretamente com o vendedor. Tudo acontece dentro da plataforma, sem necessidade de um checkout tradicional para comprar produtos."
            />
            <Reveal className="mt-10 sm:mt-14" delay={120}>
              <ChatMockup />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
