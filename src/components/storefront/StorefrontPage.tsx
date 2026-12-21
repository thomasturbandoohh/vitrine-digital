import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowUpRight,
  Facebook,
  Globe,
  Heart,
  Instagram,
  MapPin,
  MessageCircle,
  Music2,
  Share2,
  Store,
  Clock3,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/landing/Logo";
import { ProductImage, StoreAvatar } from "@/components/landing/primitives";
import { CommandSearch } from "@/components/explorar/CommandSearch";
import { FavoriteButton } from "@/components/explorar/FavoriteButton";
import { stores } from "@/data/catalog";
import { useRegion } from "@/hooks/use-region";
import { useAuth } from "@/lib/auth-context";
import type { DemoStorefront, StoreAccent, StoreSectionId } from "@/lib/demo-store";
import { PLATFORM_NAME } from "@/config/site";
import { demoProducts, type DemoProduct } from "@/lib/demo-products";
import { demoCatalog } from "@/lib/demo-catalog";

const accents: Record<StoreAccent, string> = {
  salvia: "oklch(0.53 0.045 146)",
  oliva: "oklch(0.5 0.06 115)",
  terracota: "oklch(0.58 0.11 45)",
  areia: "oklch(0.72 0.06 80)",
  grafite: "oklch(0.3 0.008 60)",
  vinho: "oklch(0.42 0.09 15)",
};
const dayKeys = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"] as const;
const dayLabels = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
const sectionTitles: Record<StoreSectionId, string> = {
  destaques: "Destaques",
  produtos: "Todos os produtos",
  sobre: "Sobre a loja",
  horario: "Horário e localização",
  contactos: "Contactos e redes",
};

function isOpenNow(store: DemoStorefront): boolean {
  const now = new Date();
  const hours = store.informacoes.horario[dayKeys[now.getDay()]!];
  if (!hours?.aberto) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  const start = Number(hours.abertura.slice(0, 2)) * 60 + Number(hours.abertura.slice(3, 5));
  const end = Number(hours.fecho.slice(0, 2)) * 60 + Number(hours.fecho.slice(3, 5));
  return current >= start && current <= end;
}
function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "V"
  );
}
function socialUrl(value: string, kind: "instagram" | "facebook" | "tiktok" | "site"): string {
  if (/^https?:\/\//i.test(value)) return value;
  if (kind === "instagram") return "https://instagram.com/" + value.replace(/^@/, "");
  if (kind === "tiktok") return "https://tiktok.com/@" + value.replace(/^@/, "");
  if (kind === "facebook") return "https://facebook.com/" + value.replace(/^@/, "");
  return "https://" + value;
}
function SectionHeading({
  eyebrow,
  title,
  accent,
}: {
  eyebrow: string;
  title: string;
  accent: string;
}) {
  return (
    <div className="mb-5">
      <p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{title}</h2>
    </div>
  );
}
export function StoreStatusPill({ open }: { open: boolean }) {
  return (
    <span
      className={
        open
          ? "inline-flex items-center rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-deep"
          : "inline-flex items-center rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground"
      }
    >
      <span
        className={
          "mr-1.5 inline-block size-1.5 rounded-full " + (open ? "bg-sage" : "bg-muted-foreground")
        }
      />
      {open ? "Aberto agora" : "Fechado"}
    </span>
  );
}
function StoreProducts({
  store,
  accent,
  owner,
  featured = false,
}: {
  store: DemoStorefront;
  accent: string;
  owner: boolean;
  featured?: boolean;
}) {
  const { price } = useRegion();
  const catalog = stores.find((item) => item.slug === store.slug);
  const [dynamicProducts, setDynamicProducts] = useState<DemoProduct[]>([]);
  const [category, setCategory] = useState("");
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        let items = await demoProducts.listPublicProducts(store.id);
        if (!items.length && store.id.startsWith("extra-")) {
          const sample = (await demoCatalog.listStores()).find((item) => item.slug === store.slug);
          items = (sample?.products || []).map((product, index) => ({
            id: product.id, storeId: store.id, nome: product.name, descricao: product.description,
            imagens: product.images, preco: product.price, ...(product.oldPrice ? { precoAntigo: product.oldPrice } : {}),
            moeda: product.currency, categoriaLoja: product.category, variantes: product.variants.map((variant) => ({ nome: variant.name, valores: variant.values })),
            stock: product.stock, destaque: index === 0, estado: "publicado" as const, ordem: index,
            criadoEm: product.createdAt, atualizadoEm: product.createdAt,
          }));
        }
        if (active) setDynamicProducts(items);
      } catch {
        if (active) setDynamicProducts([]);
      }
    })();
    return () => { active = false; };
  }, [store.id, store.slug]);
  if (dynamicProducts.length || store.id === "store-demo-seller") {
    const categories = [...new Set(dynamicProducts.map((item) => item.categoriaLoja).filter(Boolean) as string[])];
    const filtered = dynamicProducts.filter((item) => (!featured || item.destaque) && (!category || item.categoriaLoja === category));
    return (
      <div>
        {!featured && categories.length > 0 && (
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCategory("")} className={"shrink-0 rounded-full px-4 py-2 text-xs font-semibold " + (!category ? "text-white" : "bg-secondary text-foreground")} style={!category ? { backgroundColor: accent } : undefined}>Todos os produtos</button>
            {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={"shrink-0 rounded-full px-4 py-2 text-xs font-semibold " + (category === item ? "text-white" : "bg-secondary text-foreground")} style={category === item ? { backgroundColor: accent } : undefined}>{item}</button>)}
          </div>
        )}
        {filtered.length ? (
          <div className={"grid gap-3 " + (store.aparencia.layoutProdutos === "lista" ? "grid-cols-1" : store.aparencia.layoutProdutos === "grelha-grande" ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3")}>
            {filtered.map((product) => (
              <button key={product.id} type="button" onClick={() => window.location.assign("/loja/" + store.slug + "/p/" + product.id)} className={"group min-w-0 overflow-hidden border border-border bg-card text-left transition-all hover:-translate-y-0.5 hover:shadow-soft " + (store.aparencia.cantos === "suaves" ? "rounded-2xl" : "rounded-lg")}>
                <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
                  <img src={product.imagens[0]} alt={product.nome} className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                  {product.estado === "publicado" && product.stock !== "ilimitado" && product.stock <= 0 && <span className="absolute left-2 top-2 rounded-full bg-card px-2.5 py-1 text-[10px] font-semibold">Esgotado</span>}
                  {product.precoAntigo && product.precoAntigo > product.preco && <span className="absolute right-2 top-2 rounded-full px-2.5 py-1 text-[10px] font-semibold text-white" style={{backgroundColor:accent}}>−{Math.round((1-product.preco/product.precoAntigo)*100)}%</span>}
                </div>
                <span className="block p-3">
                  <span className="block truncate text-sm font-semibold">{product.nome}</span>
                  <span className="mt-1 block text-sm font-semibold">{new Intl.NumberFormat("pt-PT",{style:"currency",currency:product.moeda}).format(product.preco)}</span>
                  {product.precoAntigo && <span className="text-xs text-muted-foreground line-through">{new Intl.NumberFormat("pt-PT",{style:"currency",currency:product.moeda}).format(product.precoAntigo)}</span>}
                </span>
              </button>
            ))}
          </div>
        ) : <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Ainda não há produtos nesta categoria.</p>}
      </div>
    );
  }
  const products = catalog?.products ?? [];
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/70 px-5 py-12 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep"><Store className="size-5" /></span>
        <h3 className="mt-4 font-display text-lg font-semibold">{owner ? "Adicione os seus primeiros produtos" : "Esta vitrine ainda não tem produtos publicados."}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{owner ? "Adicione produtos para os apresentar nesta vitrine." : "Os produtos desta loja vão aparecer aqui quando estiverem disponíveis."}</p>
        {owner && <a href="/painel/produtos/novo" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold" style={{color:accent}}>Adicionar produto <ArrowUpRight className="size-4" /></a>}
      </div>
    );
  }
  const visibleProducts = featured ? products.slice(0, 3) : products;
  return (
    <div className={"grid gap-3 " + (store.aparencia.layoutProdutos === "lista" ? "grid-cols-1" : store.aparencia.layoutProdutos === "grelha-grande" ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3")}>
      {visibleProducts.map((product) => (
        <button key={product.id} type="button" onClick={() => window.location.assign("/loja/" + store.slug + "/p/sample-" + product.id)} className={"group min-w-0 overflow-hidden border border-border bg-card text-left transition-all hover:-translate-y-0.5 hover:shadow-soft " + (store.aparencia.cantos === "suaves" ? "rounded-2xl" : "rounded-lg")}>
          <ProductImage src={product.image} alt={product.name} className="aspect-[4/5]" />
          <span className="block p-3"><span className="block truncate text-sm font-semibold">{product.name}</span><span className="mt-1 block text-sm text-muted-foreground">{price(product.price)}</span></span>
        </button>
      ))}
    </div>
  );
}

export function StorefrontPage({
  store,
  isOwner = false,
  preview = false,
}: {
  store: DemoStorefront;
  isOwner?: boolean;
  preview?: boolean;
}) {
  const { user } = useAuth();
  const accent = accents[store.aparencia.corDestaque];
  const accentText = store.aparencia.corDestaque === "areia" ? "#24231f" : "#ffffff";
  const pageBackground =
    store.aparencia.fundo === "branco"
      ? "#ffffff"
      : store.aparencia.fundo === "areia"
        ? "oklch(0.948 0.026 92)"
        : "oklch(0.981 0.003 85)";
  const open = isOpenNow(store);
  const rounded = store.aparencia.cantos === "suaves" ? "rounded-3xl" : "rounded-lg";
  const socials = store.informacoes.redes;
  const hasSocials = Object.values(socials).some(Boolean);

  useEffect(() => {
    if (preview) return;
    document.title = store.nomeComercial + " · " + PLATFORM_NAME;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.setAttribute("name", "description");
      document.head.appendChild(description);
    }
    description.setAttribute("content", store.descricaoCurta);
  }, [store.nomeComercial, store.descricaoCurta, preview]);

  const share = async () => {
    const link = window.location.origin + "/loja/" + store.slug;
    if (navigator.share) {
      try {
        await navigator.share({
          title: store.nomeComercial,
          text: store.descricaoCurta,
          url: link,
        });
      } catch {
        /* A partilha pode ser cancelada pelo utilizador. */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      toast("Link copiado", { description: "Partilhe a vitrine com os seus contactos." });
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };
  const actions = (
    <>
      <Button
        className="w-full"
        style={{ backgroundColor: accent, color: accentText }}
        onClick={() =>
          toast("Conversar com o vendedor", {
            description: "O chat com vendedores chega na Fase 6.",
          })
        }
      >
        <MessageCircle /> Conversar com o vendedor
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Guardar loja"
        onClick={() => toast("Favoritos", { description: "Guardar lojas chega na Fase 5." })}
      >
        <Heart />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Partilhar vitrine"
        onClick={() => void share()}
      >
        <Share2 />
      </Button>
    </>
  );

  const sectionContent: Record<StoreSectionId, ReactNode> = {
    destaques: (
      <section className="mt-12 sm:mt-16">
        <div className="mb-5 flex items-end justify-between gap-3">
          <SectionHeading
            eyebrow="Escolhas da loja"
            title={sectionTitles.destaques}
            accent={accent}
          />
          <span className="pb-5 text-xs text-muted-foreground">Selecção da loja</span>
        </div>
        <StoreProducts store={store} accent={accent} owner={isOwner} featured />
      </section>
    ),
    produtos: (
      <section className="mt-12 sm:mt-16">
        <SectionHeading eyebrow="Descubra" title={sectionTitles.produtos} accent={accent} />
        <StoreProducts store={store} accent={accent} owner={isOwner} />
      </section>
    ),
    sobre: (
      <section
        className={
          "mt-12 grid gap-5 border border-border bg-card p-5 sm:mt-16 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8 " +
          rounded
        }
      >
        {store.logo ? (
          <img src={store.logo} alt="" className="size-14 rounded-xl object-cover" />
        ) : (
          <span className="flex size-14 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
            <Store className="size-6" />
          </span>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>
            A nossa história
          </p>
          <h2 className="mt-1 font-display text-xl font-bold">{sectionTitles.sobre}</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {store.sobre || store.descricaoCurta}
          </p>
        </div>
      </section>
    ),
    horario: (
      <section
        className={
          "mt-12 grid gap-5 border border-border bg-card p-5 sm:mt-16 sm:grid-cols-2 sm:p-8 " +
          rounded
        }
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>
            Visite-nos
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold">{sectionTitles.horario}</h2>
          <div className="mt-4">
            <StoreStatusPill open={open} />
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {store.informacoes.cidade}
            {store.informacoes.bairro ? ", " + store.informacoes.bairro : ""}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {store.informacoes.entregas.map((value) => (
              <span
                key={value}
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs"
              >
                <Truck className="size-3" />
                {value === "entrega-local"
                  ? "Entrega local"
                  : value === "levantamento"
                    ? "Levantamento na loja"
                    : "Envio nacional"}
              </span>
            ))}
          </div>
          <p className="mt-5 text-xs text-muted-foreground">
            Pagamentos combinados directamente com o vendedor:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {store.informacoes.pagamentosAceites.map((value) => (
              <span
                key={value}
                className="rounded-full bg-sage-soft px-3 py-1 text-xs text-sage-deep"
              >
                {value}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-secondary/70 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Clock3 className="size-4" /> Horário semanal
          </div>
          <div className="space-y-2">
            {dayKeys
              .slice(1)
              .concat(dayKeys[0])
              .map((day, index) => {
                const hours = store.informacoes.horario[day];
                return (
                  <div
                    key={day}
                    className="flex items-center justify-between gap-3 border-b border-border/60 pb-2 text-xs last:border-0"
                  >
                    <span className="text-muted-foreground">{dayLabels[(index + 1) % 7]}</span>
                    <span className="font-medium">
                      {hours?.aberto ? hours.abertura + " — " + hours.fecho : "Fechado"}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      </section>
    ),
    contactos: hasSocials ? (
      <section className={"mt-12 border border-border bg-card p-5 sm:mt-16 sm:p-8 " + rounded}>
        <p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>
          Fale connosco
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold">{sectionTitles.contactos}</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          {socials.instagram && (
            <a
              href={socialUrl(socials.instagram, "instagram")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"
            >
              <Instagram className="size-4" /> Instagram
            </a>
          )}
          {socials.facebook && (
            <a
              href={socialUrl(socials.facebook, "facebook")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"
            >
              <Facebook className="size-4" /> Facebook
            </a>
          )}
          {socials.tiktok && (
            <a
              href={socialUrl(socials.tiktok, "tiktok")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"
            >
              <Music2 className="size-4" /> TikTok
            </a>
          )}
          {socials.site && (
            <a
              href={socialUrl(socials.site, "site")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"
            >
              <Globe className="size-4" /> Site
            </a>
          )}
        </div>
      </section>
    ) : null,
  };
  const visibleSections = store.seccoes.filter((section) => section.visivel);

  return (
    <div
      className="min-h-[680px] overflow-hidden bg-background text-foreground"
      style={{ backgroundColor: pageBackground, "--store-accent": accent } as CSSProperties}
    >
      {!preview && (
        <div className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
          <div className="glass mx-auto flex h-14 max-w-6xl items-center gap-4 rounded-full px-4 sm:px-6">
            <a href="/" aria-label="Voltar à página inicial">
              <Logo />
            </a>
            <a
              href="/explorar"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              Explorar vitrines
            </a>
            <div className="ml-auto flex items-center gap-2">
              <CommandSearch />
              <FavoriteButton id={store.id} type="store" />
              {user ? (
                <a
                  href={user.tipo === "vendedor" ? "/painel" : "/conta"}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 py-1 pl-1 pr-3 text-sm font-semibold"
                >
                  <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-sage-soft text-xs text-sage-deep">
                    {user.avatar ? (
                      <img src={user.avatar} alt="" className="size-full object-cover" />
                    ) : (
                      initials(user.nome)
                    )}
                  </span>
                  <span className="hidden sm:inline">{user.nome.split(" ")[0]}</span>
                </a>
              ) : (
                <a href="/entrar" className="text-sm font-semibold hover:text-sage-deep">
                  Entrar
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      {preview && (
        <div className="border-b border-border bg-card px-4 py-2 text-center text-xs font-semibold text-muted-foreground">
          Pré-visualização em tempo real · Apenas o proprietário vê estas alterações
        </div>
      )}
      {isOwner && !preview && (
        <div className="mx-auto mt-3 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl bg-sage-soft px-4 py-3 text-sm text-sage-deep">
          <span>
            {store.estado === "rascunho"
              ? "Rascunho: só você vê esta página."
              : "Está a ver a sua vitrine como os compradores a veem."}
          </span>
          <Button
            size="sm"
            variant="sage"
            onClick={() => window.location.assign("/painel/vitrine")}
          >
            Editar vitrine
          </Button>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-8">
        <header>
          {store.aparencia.estiloCapa !== "sem-capa" ? (
            <div
              className={
                "relative overflow-hidden bg-sand " +
                (store.aparencia.estiloCapa === "compacta" ? "h-36 sm:h-40" : "h-48 sm:h-80") +
                " " +
                rounded
              }
            >
              {store.capa ? (
                <img
                  src={store.capa}
                  alt={"Capa da loja " + store.nomeComercial}
                  className="size-full object-cover"
                  style={{ objectPosition: "center " + store.capaPosicao + "%" }}
                />
              ) : (
                <div
                  className="size-full"
                  style={{ backgroundColor: "color-mix(in oklch, " + accent + " 8%, transparent)" }}
                />
              )}
            </div>
          ) : (
            <div
              className={"h-24 " + rounded}
              style={{ backgroundColor: "color-mix(in oklch, " + accent + " 8%, transparent)" }}
            />
          )}
          <div className="relative mx-auto -mt-10 flex max-w-4xl flex-col items-center px-4 text-center sm:-mt-12">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-card shadow-soft sm:size-24">
              {store.logo ? (
                <img
                  src={store.logo}
                  alt={"Logótipo de " + store.nomeComercial}
                  className="size-full object-cover"
                />
              ) : (
                <StoreAvatar
                  initials={initials(store.nomeComercial)}
                  tone="bg-sage-soft text-sage-deep"
                  className="size-full rounded-none text-xl"
                />
              )}
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {store.nomeComercial || "A sua vitrine"}
            </h1>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                {store.categoria}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                <MapPin className="size-3" /> {store.informacoes.cidade}
                {store.informacoes.bairro ? " · " + store.informacoes.bairro : ""}
              </span>
            </div>
            {store.mensagemBoasVindas && (
              <p className="mt-4 text-sm font-medium" style={{ color: accent }}>
                {store.mensagemBoasVindas}
              </p>
            )}
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {store.descricaoCurta}
            </p>
            <div className="mt-6 hidden w-full max-w-lg items-center gap-2 sm:flex">{actions}</div>
          </div>
        </header>

        {visibleSections.map((section) => (
          <div key={section.id}>{sectionContent[section.id]}</div>
        ))}

        <footer className="mt-14 border-t border-border py-8 text-center text-xs text-muted-foreground">
          Vitrine criada com{" "}
          <a href="/" className="font-semibold text-foreground">
            {PLATFORM_NAME}
          </a>{" "}
          ·{" "}
          <a
            href="/criar-conta?tipo=vendedor"
            className="font-semibold text-foreground hover:underline"
          >
            Crie a sua vitrine
          </a>
        </footer>
      </main>
      {!preview && (
        <div className="glass fixed inset-x-3 bottom-3 z-40 flex items-center gap-2 rounded-2xl p-2 shadow-float sm:hidden">
          {actions}
        </div>
      )}
      {preview && <div className="h-4" />}
    </div>
  );
}
