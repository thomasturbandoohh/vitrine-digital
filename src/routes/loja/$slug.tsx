import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { StorefrontPage } from "@/components/storefront/StorefrontPage";
import { useAuth } from "@/lib/auth-context";
import { demoStore, type DemoStorefront } from "@/lib/demo-store";
import { PLATFORM_NAME } from "@/config/site";
import { demoCatalog } from "@/lib/demo-catalog";

export const Route = createFileRoute("/loja/$slug")({
  head: ({ params }) => ({ meta: [{ title: params.slug + " · " + PLATFORM_NAME }] }),
  component: PublicStoreRoute,
});

function PublicStoreRoute() {
  const { slug } = Route.useParams();
  const { status, user } = useAuth();
  const [store, setStore] = useState<DemoStorefront | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (status === "loading")
      return () => {
        active = false;
      };
    setLoading(true);
    void (async () => {
      try {
        if (user?.tipo === "vendedor") {
          try {
            const own = await demoStore.getMyStore();
            if (own.published?.slug === slug) {
              if (active) {
                setStore(own.published);
                setIsOwner(true);
              }
              return;
            }
            if (own.draft.slug === slug) {
              if (active) {
                setStore(own.draft);
                setIsOwner(true);
              }
              return;
            }
          } catch {
            // Continua para a pesquisa da versão pública.
          }
        }
        let published = await demoStore.getPublicStore(slug);
        if (!published) {
          const sample = (await demoCatalog.listStores()).find((item) => item.slug === slug);
          if (sample) {
            const day = { aberto: true, abertura: "09:00", fecho: "18:00" };
            published = {
              id: sample.id, ownerId: "", slug: sample.slug, nomeComercial: sample.name,
              categoria: sample.category, descricaoCurta: sample.description, sobre: sample.description,
              logo: sample.logo, capa: sample.cover, capaPosicao: 50,
              aparencia: { corDestaque: "salvia", estiloCapa: "larga", layoutProdutos: "grelha", fundo: "off-white", cantos: "suaves" },
              informacoes: { cidade: sample.city, horario: { segunda: day, terca: day, quarta: day, quinta: day, sexta: day, sabado: day, domingo: { aberto: false, abertura: "09:00", fecho: "13:00" } }, entregas: ["entrega-local", "levantamento", "envio-nacional"], pagamentosAceites: [], redes: {} },
              seccoes: [{ id: "destaques", visivel: true }, { id: "produtos", visivel: true }, { id: "sobre", visivel: true }, { id: "horario", visivel: true }, { id: "contactos", visivel: true }],
              estado: "publicada", publicadaEm: sample.createdAt, atualizadaEm: sample.createdAt,
            };
          }
        }
        if (active) {
          setStore(published);
          setIsOwner(false);
        }
      } catch {
        if (active) {
          setStore(null);
          setIsOwner(false);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, status, user?.id, user?.tipo]);

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-5">
        <div className="mx-auto max-w-6xl animate-pulse space-y-5">
          <div className="h-14 rounded-full bg-secondary" />
          <div className="h-64 rounded-3xl bg-secondary" />
          <div className="h-48 rounded-3xl bg-secondary" />
        </div>
      </main>
    );
  }
  if (!store) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
          404
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold">Vitrine não encontrada</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Este endereço não existe ou a vitrine ainda não foi publicada.
        </p>
        <Button className="mt-6" onClick={() => window.location.assign("/#vitrines")}>
          Explorar vitrines
        </Button>
      </main>
    );
  }
  return <StorefrontPage store={store} isOwner={isOwner} />;
}
