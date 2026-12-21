import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Copy,
  Eye,
  Image,
  MapPin,
  Package,
  Palette,
  Share2,
  Store,
  Clock3,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/landing/Reveal";
import { site } from "@/config/site";
import { useMyStore } from "@/hooks/use-my-store";
import { PainelLayout } from "@/components/painel/PainelLayout";
import { demoProducts } from "@/lib/demo-products";

function Metric({ icon: Icon, title, value, description }: { icon: typeof Eye; title: string; value?: string; description?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-display text-2xl font-semibold">{value ?? "—"}</p>
      <p className="mt-1 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {description ?? "Disponível nas próximas fases"}
      </p>
    </div>
  );
}

export function PainelDashboard() {
  const { snapshot, loading, error } = useMyStore();
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [publishedProducts, setPublishedProducts] = useState(0);
  useEffect(() => { void demoProducts.listMyProducts().then((products) => setPublishedProducts(products.filter((product) => product.estado === "publicado").length)).catch(() => setPublishedProducts(0)); }, []);
  const store = snapshot?.draft;
  const items = store
    ? [
        { label: "Logo adicionado", done: Boolean(store.logo), tab: "identidade", icon: Image },
        { label: "Capa adicionada", done: Boolean(store.capa), tab: "identidade", icon: Image },
        {
          label: "Descrição preenchida",
          done: store.descricaoCurta.trim().length > 0,
          tab: "identidade",
          icon: ClipboardCheck,
        },
        {
          label: "Aparência escolhida",
          done: Boolean(store.aparencia.corDestaque),
          tab: "aparencia",
          icon: Palette,
        },
        {
          label: "Horário e localização",
          done: Boolean(store.informacoes.cidade) && DAYS_READY(store),
          tab: "informacoes",
          icon: Clock3,
        },
        {
          label: "Redes sociais ou contactos",
          done: Object.values(store.informacoes.redes).some(Boolean),
          tab: "informacoes",
          icon: Share2,
        },
        {
          label: "Vitrine publicada",
          done: Boolean(snapshot?.published),
          tab: "publicacao",
          icon: Store,
        },
        {
          label: "Primeiro produto publicado",
          done: publishedProducts > 0,
          tab: "produtos",
          icon: Package,
        },
      ]
    : [];
  const completed = items.filter((item) => item.done).length;
  const percent = items.length ? Math.round((completed / items.length) * 100) : 0;
  const copyLink = async () => {
    if (!store) return;
    const link = window.location.origin + "/loja/" + store.slug;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast("Link copiado");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  return (
    <PainelLayout currentPage="home">
      {loading ? (
        <div className="animate-pulse space-y-5">
          <div className="h-36 rounded-3xl bg-secondary" />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-72 rounded-3xl bg-secondary" />
            <div className="h-72 rounded-3xl bg-secondary" />
          </div>
        </div>
      ) : error || !store ? (
        <div className="rounded-3xl border border-border bg-card p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Não foi possível carregar a vitrine</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "Entre novamente para continuar."}
          </p>
          <Button className="mt-5" onClick={() => window.location.reload()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.14em] text-sage-deep">
                  {new Intl.DateTimeFormat("pt-PT", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }).format(new Date())}
                </p>
                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Olá, {user?.nome.split(/\s+/)[0] || "vendedor"}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {snapshot?.published
                    ? "A sua vitrine está online."
                    : "A sua vitrine está quase pronta para ser publicada."}
                </p>
              </div>
              <span
                className={
                  snapshot?.published
                    ? "rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-deep"
                    : "rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-foreground"
                }
              >
                <span className="mr-1.5 inline-block size-1.5 rounded-full bg-current" />
                {snapshot?.published ? "Publicada" : "Rascunho"}
              </span>
            </div>
          </Reveal>

          <div className="mt-7 grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.85fr)]">
            <Reveal delay={60}>
              <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                <div className="relative h-44 bg-sand sm:h-56">
                  {store.capa ? (
                    <img
                      src={store.capa}
                      alt={"Capa de " + store.nomeComercial}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-sage-deep">
                      <Image className="size-8" />
                    </div>
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-card/90 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                    {store.categoria}
                  </span>
                  <span className="absolute bottom-0 left-5 flex size-16 translate-y-1/2 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-sage-soft text-base font-bold text-sage-deep">
                    {store.logo ? (
                      <img src={store.logo} alt="" className="size-full object-cover" />
                    ) : (
                      store.nomeComercial.slice(0, 2).toUpperCase()
                    )}
                  </span>
                </div>
                <div className="p-5 pt-12 sm:p-7 sm:pt-14">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                        A sua vitrine
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-bold">
                        {store.nomeComercial || "A sua loja"}
                      </h2>
                      <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3.5" />
                        {store.informacoes.cidade}
                        {store.informacoes.bairro ? " · " + store.informacoes.bairro : ""}
                      </p>
                    </div>
                    <span
                      className={
                        snapshot?.published
                          ? "rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-deep"
                          : "rounded-full bg-sand px-3 py-1.5 text-xs font-semibold"
                      }
                    >
                      {snapshot?.published ? "Publicada" : "Rascunho"}
                    </span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl bg-secondary p-3">
                    <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                      {site.storeUrlBase}/loja/{store.slug}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => void copyLink()}>
                      <Copy />
                      {copied ? "Copiado" : "Copiar link"}
                    </Button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button onClick={() => window.location.assign("/painel/vitrine")}>
                      Editar vitrine
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => window.location.assign("/loja/" + store.slug)}
                    >
                      Ver vitrine <ArrowUpRight />
                    </Button>
                  </div>
                </div>
              </section>
            </Reveal>

            <Reveal delay={120}>
              <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                      Preparação
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold">Configuração da vitrine</h2>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{completed} de 7</span>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-sage transition-all duration-500"
                    style={{ width: percent + "%" }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{percent}% concluído</p>
                <ul className="mt-5 space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.label}>
                        <button
                          onClick={() => window.location.assign("/painel/vitrine?tab=" + item.tab)}
                          className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left text-sm transition-colors hover:bg-secondary"
                        >
                          <span
                            className={
                              item.done
                                ? "flex size-7 items-center justify-center rounded-full bg-sage-soft text-sage-deep"
                                : "flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground"
                            }
                          >
                            {item.done ? (
                              <Check className="size-4" />
                            ) : (
                              <Icon className="size-3.5" />
                            )}
                          </span>
                          <span
                            className={
                              item.done ? "flex-1 text-muted-foreground line-through" : "flex-1"
                            }
                          >
                            {item.label}
                          </span>
                          <ArrowUpRight className="size-3.5 text-muted-foreground" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </Reveal>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Reveal delay={80}>
              <Metric icon={Eye} title="Visitas" />
            </Reveal>
            <Reveal delay={140}>
              <Metric icon={MessageCircle} title="Conversas" />
            </Reveal>
            <Reveal delay={200}>
              <Metric icon={Package} title="Produtos" />
            </Reveal>
          </div>

          <Reveal delay={240}>
            <section className="mt-5 rounded-3xl border border-border bg-card p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                  O que vem a seguir
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">Mais ferramentas a caminho</h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    icon: Package,
                    title: "Produtos",
                    phase: "Fase 4",
                    desc: "Apresente os seus artigos.",
                  },
                  {
                    icon: Store,
                    title: "Explorar e favoritos",
                    phase: "Fase 5",
                    desc: "Descubra e guarde lojas.",
                  },
                  {
                    icon: MessageCircle,
                    title: "Chat",
                    phase: "Fase 6",
                    desc: "Converse com compradores.",
                  },
                  {
                    icon: ExternalLink,
                    title: "Planos",
                    phase: "Fase 7",
                    desc: "Conheça opções de crescimento.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.phase} className="rounded-2xl bg-secondary/70 p-4">
                      <span className="flex size-9 items-center justify-center rounded-xl bg-card text-sage-deep">
                        <Icon className="size-4" />
                      </span>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <b className="text-sm">{item.title}</b>
                        <span className="rounded-full bg-card px-2 py-1 text-[10px] font-semibold text-muted-foreground">
                          {item.phase}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </Reveal>
        </>
      )}
    </PainelLayout>
  );
}

function DAYS_READY(store: NonNullable<ReturnType<typeof useMyStore>["draft"]>): boolean {
  return (
    Boolean(store.informacoes.cidade) &&
    Object.values(store.informacoes.horario).some((day) => day.aberto)
  );
}
