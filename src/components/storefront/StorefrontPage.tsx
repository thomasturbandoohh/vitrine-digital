import { useEffect } from "react";
import {
  ArrowUpRight, Facebook, Globe, Heart, Instagram, MapPin, MessageCircle,
  Music2, Share2, Store, Clock3, Truck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/landing/Logo";
import { ProductImage, StoreAvatar } from "@/components/landing/primitives";
import { stores } from "@/data/catalog";
import { useRegion } from "@/hooks/use-region";
import type { DemoStorefront, StoreAccent } from "@/lib/demo-store";
import { PLATFORM_NAME, site } from "@/config/site";

const accents: Record<StoreAccent, string> = {
  salvia: "oklch(0.53 0.045 146)",
  oliva: "oklch(0.5 0.06 115)",
  terracota: "oklch(0.58 0.11 45)",
  areia: "oklch(0.72 0.06 80)",
  grafite: "oklch(0.3 0.008 60)",
  vinho: "oklch(0.42 0.09 15)",
};
const dayKeys = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"] as const;
const dayLabels = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

function isOpenNow(store: DemoStorefront): boolean {
  const now = new Date();
  const day = dayKeys[now.getDay()]!;
  const hours = store.informacoes.horario[day];
  if (!hours?.aberto) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  const start = Number(hours.abertura.slice(0, 2)) * 60 + Number(hours.abertura.slice(3, 5));
  const end = Number(hours.fecho.slice(0, 2)) * 60 + Number(hours.fecho.slice(3, 5));
  return current >= start && current <= end;
}
function StoreStatus({ open }: { open: boolean }) {
  return (
    <span className={open ? "rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-deep" : "rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground"}>
      <span className={"mr-1.5 inline-block size-1.5 rounded-full " + (open ? "bg-sage" : "bg-muted-foreground")} />
      {open ? "Aberto agora" : "Fechado"}
    </span>
  );
}
function StoreProductGrid({ store, compact = false }: { store: DemoStorefront; compact?: boolean }) {
  const { price } = useRegion();
  const catalog = stores.find((item) => item.slug === store.slug);
  if (!catalog?.products.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/70 px-5 py-12 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep"><Store className="size-5" /></span>
        <h3 className="mt-4 font-display text-lg font-semibold">Esta vitrine ainda não tem produtos publicados.</h3>
        <p className="mt-2 text-sm text-muted-foreground">Os produtos desta loja vão aparecer aqui quando estiverem disponíveis.</p>
      </div>
    );
  }
  return (
    <div className={"grid gap-3 " + (store.aparencia.layoutProdutos === "lista" ? "grid-cols-1" : store.aparencia.layoutProdutos === "grelha-grande" ? "grid-cols-2" : "grid-cols-2 md:grid-cols-3")}>
      {catalog.products.map((product) => (
        <button
          key={product.id}
          type="button"
          onClick={() => toast("Página de produto", { description: "As páginas de produto chegam na Fase 4." })}
          className={"group min-w-0 overflow-hidden border border-border bg-card text-left transition-all hover:-translate-y-0.5 hover:shadow-soft " + (store.aparencia.cantos === "suaves" ? "rounded-2xl" : "rounded-lg") + (store.aparencia.layoutProdutos === "lista" ? " flex items-center gap-4 p-3" : "")}
        >
          <ProductImage
            src={product.image}
            alt={product.name}
            className={store.aparencia.layoutProdutos === "lista" ? "size-24 shrink-0 rounded-xl" : "aspect-square"}
          />
          <span className={store.aparencia.layoutProdutos === "lista" ? "min-w-0 flex-1 py-1 pr-2" : "block p-3"}>
            <span className="block truncate text-sm font-semibold">{product.name}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{price(product.price)}</span>
            {!compact && <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-deep">Ver produto <ArrowUpRight className="size-3" /></span>}
          </span>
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
  const accent = accents[store.aparencia.corDestaque];
  const accentText = store.aparencia.corDestaque === "areia" ? "#24231f" : "#ffffff";
  const pageBackground = store.aparencia.fundo === "branco" ? "#ffffff" : store.aparencia.fundo === "areia" ? "oklch(0.948 0.026 92)" : "oklch(0.981 0.003 85)";
  const catalog = stores.find((item) => item.slug === store.slug);
  const visible = (id: string) => store.seccoes.find((section) => section.id === id)?.visivel !== false;
  const open = isOpenNow(store);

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
      try { await navigator.share({ title: store.nomeComercial, text: store.descricaoCurta, url: link }); }
      catch { /* A partilha pode ser cancelada pelo utilizador. */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      toast("Link copiado", { description: "Partilhe a vitrine com os seus contactos." });
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };
  const actionButtons = (
    <>
      <Button
        className="w-full"
        style={{ backgroundColor: accent, color: accentText }}
        onClick={() => toast("Conversar com o vendedor", { description: "O chat com vendedores chega na Fase 6." })}
      >
        <MessageCircle /> Conversar com o vendedor
      </Button>
      <Button variant="outline" size="icon" aria-label="Guardar loja" onClick={() => toast("Favoritos", { description: "Guardar lojas chega na Fase 5." })}>
        <Heart />
      </Button>
      <Button variant="outline" size="icon" aria-label="Partilhar vitrine" onClick={() => void share()}>
        <Share2 />
      </Button>
    </>
  );

  return (
    <div className="min-h-[680px] overflow-hidden bg-background text-foreground" style={{ backgroundColor: pageBackground, "--store-accent": accent } as React.CSSProperties}>
      {!preview && (
        <div className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
          <div className="glass mx-auto flex h-14 max-w-6xl items-center gap-4 rounded-full px-4 sm:px-6">
            <a href="/" aria-label="Voltar à página inicial"><Logo /></a>
            <a href="/#vitrines" className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">Explorar vitrines</a>
            <div className="ml-auto">
              <a href="/entrar" className="text-sm font-semibold hover:text-sage-deep">Entrar</a>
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
          <span>Está a ver a sua vitrine como os compradores a veem.</span>
          <Button size="sm" variant="sage" onClick={() => window.location.assign("/painel/vitrine")}>Editar vitrine</Button>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 sm:pb-16 sm:pt-8">
        <header>
          {store.aparencia.estiloCapa !== "sem-capa" ? (
            <div className={"relative overflow-hidden bg-sand " + (store.aparencia.estiloCapa === "compacta" ? "h-36 sm:h-40" : "h-48 sm:h-80") + (store.aparencia.cantos === "suaves" ? " rounded-3xl" : " rounded-lg")}>
              {store.capa ? (
                <img src={store.capa} alt={"Capa da loja " + store.nomeComercial} className="size-full object-cover" style={{ objectPosition: "center " + store.capaPosicao + "%" }} />
              ) : (
                <div className="size-full" style={{ backgroundColor: "color-mix(in oklch, " + accent + " 8%, transparent)" }} />
              )}
            </div>
          ) : (
            <div className="h-24 rounded-3xl" style={{ backgroundColor: accent + "18" }} />
          )}
          <div className="relative mx-auto -mt-10 flex max-w-4xl flex-col items-center px-4 text-center sm:-mt-12">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-card shadow-soft sm:size-24">
              {store.logo ? <img src={store.logo} alt={"Logótipo de " + store.nomeComercial} className="size-full object-cover" /> : <StoreAvatar initials={store.nomeComercial.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "V"} tone="bg-sage-soft text-sage-deep" className="size-full rounded-none text-xl" />}
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">{store.nomeComercial || "A sua vitrine"}</h1>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">{store.categoria}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium"><MapPin className="size-3" /> {store.informacoes.cidade}{store.informacoes.bairro ? " · " + store.informacoes.bairro : ""}</span>
            </div>
            {store.mensagemBoasVindas && <p className="mt-4 text-sm font-medium" style={{ color: accent }}>{store.mensagemBoasVindas}</p>}
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{store.descricaoCurta}</p>
            <div className="mt-6 hidden w-full max-w-lg items-center gap-2 sm:flex">{actionButtons}</div>
          </div>
        </header>

        {visible("destaques") && (
          <section className="mt-12 sm:mt-16">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>Escolhas da loja</p><h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Destaques</h2></div>
              {catalog && <span className="text-xs text-muted-foreground">{catalog.products.length} artigos</span>}
            </div>
            <StoreProductGrid store={store} compact />
          </section>
        )}
        {visible("produtos") && (
          <section className="mt-12 sm:mt-16">
            <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>Descubra</p><h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Todos os produtos</h2></div>
            <StoreProductGrid store={store} />
          </section>
        )}
        {visible("sobre") && (
          <section className="mt-12 grid gap-5 rounded-3xl border border-border bg-card p-5 sm:mt-16 sm:grid-cols-[auto_1fr] sm:items-center sm:p-8">
            {store.logo ? <img src={store.logo} alt="" className="size-14 rounded-xl object-cover" /> : <span className="flex size-14 items-center justify-center rounded-xl bg-sage-soft text-sage-deep"><Store className="size-6" /></span>}
            <div><p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>A nossa história</p><h2 className="mt-1 font-display text-xl font-bold">Sobre a loja</h2><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{store.sobre || store.descricaoCurta}</p></div>
          </section>
        )}
        {visible("horario") && (
          <section className="mt-12 grid gap-5 rounded-3xl border border-border bg-card p-5 sm:mt-16 sm:grid-cols-2 sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>Visite-nos</p>
              <h2 className="mt-2 font-display text-2xl font-bold">Horário e localização</h2>
              <div className="mt-4"><StoreStatus open={open} /></div>
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{store.informacoes.cidade}{store.informacoes.bairro ? ", " + store.informacoes.bairro : ""}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {store.informacoes.entregas.map((value) => <span key={value} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs"><Truck className="size-3" />{value === "entrega-local" ? "Entrega local" : value === "levantamento" ? "Levantamento na loja" : "Envio nacional"}</span>)}
              </div>
              <p className="mt-5 text-xs text-muted-foreground">Pagamentos combinados directamente com o vendedor:</p>
              <div className="mt-2 flex flex-wrap gap-2">{store.informacoes.pagamentosAceites.map((value) => <span key={value} className="rounded-full bg-sage-soft px-3 py-1 text-xs text-sage-deep">{value}</span>)}</div>
            </div>
            <div className="rounded-2xl bg-secondary/70 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Clock3 className="size-4" /> Horário semanal</div>
              <div className="space-y-2">
                {dayKeys.slice(1).concat(dayKeys[0]).map((day, index) => {
                  const hours = store.informacoes.horario[day];
                  return <div key={day} className="flex items-center justify-between gap-3 border-b border-border/60 pb-2 text-xs last:border-0"><span className="text-muted-foreground">{dayLabels[(index + 1) % 7]}</span><span className="font-medium">{hours?.aberto ? hours.abertura + " — " + hours.fecho : "Fechado"}</span></div>;
                })}
              </div>
            </div>
          </section>
        )}
        {visible("contactos") && Object.values(store.informacoes.redes).some(Boolean) && (
          <section className="mt-12 rounded-3xl border border-border bg-card p-5 sm:mt-16 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}>Fale connosco</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Contactos e redes</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {store.informacoes.redes.instagram && <a href={store.informacoes.redes.instagram.startsWith("http") ? store.informacoes.redes.instagram : "https://instagram.com/" + store.informacoes.redes.instagram.replace(/^@/, "")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"><Instagram className="size-4" /> Instagram</a>}
              {store.informacoes.redes.facebook && <a href={store.informacoes.redes.facebook} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"><Facebook className="size-4" /> Facebook</a>}
              {store.informacoes.redes.tiktok && <a href={store.informacoes.redes.tiktok.startsWith("http") ? store.informacoes.redes.tiktok : "https://tiktok.com/@" + store.informacoes.redes.tiktok.replace(/^@/, "")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"><Music2 className="size-4" /> TikTok</a>}
              {store.informacoes.redes.site && <a href={store.informacoes.redes.site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"><Globe className="size-4" /> Site</a>}
            </div>
          </section>
        )}
        <footer className="mt-14 border-t border-border py-8 text-center text-xs text-muted-foreground">
          Vitrine criada com <a href="/" className="font-semibold text-foreground">{PLATFORM_NAME}</a> · <a href="/criar-conta?tipo=vendedor" className="font-semibold text-foreground hover:underline">Crie a sua vitrine</a>
        </footer>
      </main>
      {!preview && (
        <div className="glass fixed inset-x-3 bottom-3 z-40 flex items-center gap-2 rounded-2xl p-2 shadow-float sm:hidden">
          {actionButtons}
        </div>
      )}
      {preview && <div className="h-4" />}
    </div>
  );
}
