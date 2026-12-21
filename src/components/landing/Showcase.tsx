import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { stores } from "@/data/catalog";
import { useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { ProductImage, SectionHeading, StoreAvatar } from "./primitives";
import { Reveal } from "./Reveal";
import { scrollToSection } from "./scroll";

export function Showcase() {
  const [index, setIndex] = useState(0);
  const { price } = useRegion();
  const store = stores[index] ?? stores[0];

  // Permite que outras secções (ex.: chat) abram uma vitrine específica.
  useEffect(() => {
    const onSelect = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const next = stores.findIndex((item) => item.id === id);
      if (next >= 0) setIndex(next);
    };
    window.addEventListener("landing:select-store", onSelect);
    return () => window.removeEventListener("landing:select-store", onSelect);
  }, []);

  const step = (delta: number) =>
    setIndex((value) => (value + delta + stores.length) % stores.length);

  return (
    <section id="vitrines" className="py-20 sm:py-28">
      <div className="container-page">
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <SectionHeading
            eyebrow="Explorar vitrines"
            title="Lojas de todos os estilos, com a mesma qualidade."
            description="Veja como diferentes negócios podem apresentar-se na plataforma. Os exemplos são demonstrativos."
          />

          <div className="mt-5 flex flex-wrap gap-2">
            {["Moda", "Tecnologia", "Beleza", "Alimentação", "Acessórios", "Casa e decoração"].map((category) => (
              <a key={category} href={"/explorar/" + category.toLowerCase().replaceAll(" ", "-")} className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-sage hover:text-foreground">
                {category}
              </a>
            ))}
          </div>          <Reveal className="flex items-center gap-3">
            <span className="text-sm tabular-nums text-muted-foreground">
              {index + 1} / {stores.length}
            </span>
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Vitrine anterior"
              onClick={() => step(-1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              aria-label="Vitrine seguinte"
              onClick={() => step(1)}
            >
              <ArrowRight />
            </Button>
          </Reveal>
        </div>

        <Reveal className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-6">
          {/* Seleção de vitrines: lista no desktop, faixa deslizante no mobile. */}
          <ul className="no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:space-y-2 lg:overflow-visible lg:px-0">
            {stores.map((item, itemIndex) => {
              const selected = itemIndex === index;
              return (
                <li key={item.id} className="shrink-0 snap-start">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setIndex(itemIndex)}
                    className={cn(
                      "group flex w-full cursor-pointer items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-4 text-left transition-all duration-300 lg:rounded-3xl lg:p-3.5",
                      selected
                        ? "border-border bg-card shadow-soft"
                        : "border-transparent hover:bg-card/70",
                    )}
                  >
                    <StoreAvatar
                      initials={item.initials}
                      tone={item.tone}
                      className="size-9 lg:size-11"
                    />
                    <span className="min-w-0 lg:flex-1">
                      <span className="block truncate text-sm font-semibold lg:text-[15px]">
                        {item.name}
                      </span>
                      <span className="hidden truncate text-sm text-muted-foreground lg:block">
                        {item.category}
                      </span>
                    </span>
                    <ArrowRight
                      className={cn(
                        "hidden size-4 shrink-0 transition-all duration-300 lg:block",
                        selected
                          ? "text-sage"
                          : "-translate-x-1 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Pré-visualização da vitrine selecionada */}
          <article
            key={store.id}
            aria-live="polite"
            className="swap-in overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-soft"
          >
            <div className="relative">
              <img
                src={store.cover}
                alt={`Capa da vitrine ${store.name}`}
                width={1440}
                height={960}
                loading="lazy"
                decoding="async"
                className="h-44 w-full object-cover sm:h-64"
              />
              <span className="glass absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold">
                {store.category}
              </span>
            </div>

            <div className="p-5 sm:p-7">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div className="flex min-w-0 items-end gap-4">
                  <StoreAvatar
                    initials={store.initials}
                    tone={store.tone}
                    className="-mt-12 size-16 text-base ring-4 ring-card sm:-mt-14 sm:size-20"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-xl font-bold sm:text-2xl">{store.name}</h3>
                    <p className="flex items-center gap-1 truncate text-sm text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span className="truncate">
                        {store.location}
                        <span className="hidden sm:inline">
                          {" "}
                          · {site.storeUrlBase}/{store.slug}
                        </span>
                      </span>
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <Button variant="outline" onClick={() => scrollToSection("chat")}>
                    <MessageCircle />
                    Conversar
                  </Button>
                  <Button onClick={() => window.location.assign("/loja/" + store.slug)}>
                    Visitar
                    <ArrowUpRight />
                  </Button>
                </div>
              </div>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                {store.description}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
                {store.products.map((product) => (
                  <div key={product.id} className="group/product min-w-0">
                    <div className="overflow-hidden rounded-2xl">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="transition-transform duration-500 ease-out group-hover/product:scale-[1.04]"
                      />
                    </div>
                    <p className="mt-2.5 truncate text-sm font-medium">{product.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{price(product.price)}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
