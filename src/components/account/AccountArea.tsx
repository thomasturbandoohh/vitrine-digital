import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import {
  Bell,
  Check,
  Copy,
  Home,
  LogOut,
  Package,
  Settings,
  Store,
  User,
  Eye,
  MessageCircle,
  Heart,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/landing/Logo";
import { DemoBadge } from "@/components/account/DemoBadge";
import { StoreAvatar, ProductImage } from "@/components/landing/primitives";
import { Reveal } from "@/components/landing/Reveal";
import { stores } from "@/data/catalog";
import { site } from "@/config/site";
import { regions, useRegion } from "@/hooks/use-region";
import type { RegionCode } from "@/hooks/use-region";
import { useAuth } from "@/lib/auth-context";
import { demoAuth } from "@/lib/demo-auth";
import { demoStore } from "@/lib/demo-store";
import type { DemoUser } from "@/lib/demo-auth";
import { cn } from "@/lib/utils";

type AreaTab = "home" | "profile" | "settings";
const categories = [
  "Moda",
  "Tecnologia",
  "Beleza",
  "Alimentação",
  "Acessórios",
  "Casa e decoração",
];
function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function AccountFrame({ children, active }: { children: ReactNode; active: AreaTab }) {
  const { user, status, signOut } = useAuth();
  const { setRegion } = useRegion();
  useEffect(() => {
    if (status === "guest") window.location.replace("/entrar");
    if (user) {
      setRegion(user.regiao);
      if (!user.onboardingConcluido) window.location.replace("/onboarding");
      else if (user.tipo === "vendedor" && active === "home") window.location.replace("/painel");
    }
  }, [status, user, setRegion, active]);
  if (status === "loading" || !user)
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-14 rounded-full bg-secondary" />
          <div className="mt-10 h-72 rounded-3xl bg-secondary" />
        </div>
      </main>
    );
  const nav = [
    { key: "home" as const, label: "Início", href: "/conta", icon: Home },
    { key: "profile" as const, label: "Perfil", href: "/conta/perfil", icon: User },
    { key: "settings" as const, label: "Definições", href: "/conta/definicoes", icon: Settings },
  ];
  const end = async () => {
    await signOut();
    toast("Sessão terminada.");
    window.location.assign("/");
  };
  return (
    <div className="min-h-screen bg-background pb-24 sm:pb-10">
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="glass mx-auto flex h-14 max-w-[76rem] items-center gap-3 rounded-full px-3 sm:h-16 sm:px-5">
          <a href="/">
            <Logo />
          </a>
          <nav className="mx-auto hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <a
                key={item.key}
                href={item.href}
                aria-current={active === item.key ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  active === item.key
                    ? "bg-sage-soft font-semibold text-sage-deep"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <DemoBadge compact />
            <button
              onClick={() =>
                toast("Notificações", { description: "Notificações nas próximas fases." })
              }
              aria-label="Notificações"
              className="flex size-9 items-center justify-center rounded-full hover:bg-secondary"
            >
              <Bell className="size-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-card/70 p-1 pr-3 focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-sage-soft text-xs font-semibold text-sage-deep">
                  {user.avatar ? (
                    <img src={user.avatar} alt="" className="size-full object-cover" />
                  ) : (
                    initials(user.nome)
                  )}
                </span>
                <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
                  {user.nome.split(" ")[0]}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-2xl p-2">
                <div className="px-2 py-2">
                  <p className="text-sm font-semibold">{user.nome}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => window.location.assign("/conta")}>
                  A minha conta
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.assign("/conta/perfil")}>
                  Perfil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.assign("/")}>
                  Ver landing page
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void end()} className="text-destructive">
                  <LogOut className="size-4" />
                  Terminar sessão
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="container-page mt-8 sm:mt-12">{children}</main>
      <nav
        aria-label="Navegação da conta"
        className="glass fixed inset-x-3 bottom-3 z-50 grid grid-cols-3 rounded-2xl p-2 shadow-float md:hidden"
      >
        {nav.map((item) => (
          <a
            key={item.key}
            href={item.href}
            aria-current={active === item.key ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-1 rounded-xl py-2 text-xs",
              active === item.key
                ? "bg-sage-soft font-semibold text-sage-deep"
                : "text-muted-foreground",
            )}
          >
            <item.icon className="size-5" />
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function MetricCard({ icon: Icon, title }: { icon: typeof Eye; title: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-display text-2xl font-semibold">—</p>
      <p className="mt-1 text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        Disponível quando a sua vitrine estiver publicada
      </p>
    </div>
  );
}
function SellerHome({ user }: { user: DemoUser }) {
  const business = user.negocio;
  const [copied, setCopied] = useState(false);
  const slug = business?.slug || "a-sua-loja";
  const storeLink = "https://" + site.storeUrlBase + "/" + slug;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(storeLink);
      setCopied(true);
      toast("Link copiado");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_.8fr]">
        <Reveal>
          <section className="rounded-3xl bg-foreground p-6 text-background sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-sage-light">
              {new Intl.DateTimeFormat("pt-PT", {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).format(new Date())}
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">
              Olá, {user.nome.split(" ")[0]}
            </h1>
            <p className="mt-3 text-background/70">A sua vitrine está quase pronta.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button variant="inverse" onClick={() => window.location.assign("/conta/perfil")}>
                Editar perfil
              </Button>
              <Button variant="outline-inverse" onClick={() => window.location.assign("/")}>
                Ver landing page
              </Button>
            </div>
          </section>
        </Reveal>
        <Reveal delay={80}>
          <section className="h-full rounded-3xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Primeiros passos</span>
              <span className="text-xs text-sage-deep">2 de 5</span>
            </div>
            <div className="mt-4 h-1.5 rounded-full bg-secondary">
              <div className="h-full w-2/5 rounded-full bg-sage" />
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Check className="size-4 text-sage" />
                Criar conta
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 text-sage" />
                Configurar perfil
              </li>
              {[
                "Personalizar vitrine",
                "Publicar o primeiro produto",
                "Receber a primeira conversa",
              ].map((v) => (
                <li key={v} className="flex items-center gap-2 text-muted-foreground">
                  <span className="size-4 rounded-full border border-border" />
                  {v}
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Reveal delay={120}>
          <section className="overflow-hidden rounded-3xl border border-border bg-card">
            <div className="flex items-center justify-between p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                  A sua vitrine
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold">
                  {business?.nomeComercial || "A sua loja"}
                </h2>
              </div>
              <Store className="size-5 text-sage-deep" />
            </div>
            <ProductImage
              src={stores[0].cover}
              alt="Capa da vitrine"
              className="aspect-[16/6] rounded-none"
            />
            <div className="p-5 sm:p-6">
              <p className="text-sm text-muted-foreground">
                {business?.categoria || "Categoria"} ·{" "}
                {business?.descricao || "Adicione uma descrição ao seu negócio."}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-secondary p-3">
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                  {site.storeUrlBase}/{slug}
                </span>
                <Button size="sm" onClick={() => void copy()}>
                  <Copy />
                  {copied ? "Copiado" : "Copiar link"}
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => window.location.assign("/painel/vitrine")}>
                  Personalizar vitrine
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    toast("Adicionar produtos", {
                      description: "Disponível nas próximas fases · Fase 4.",
                    })
                  }
                >
                  Adicionar produtos <span className="text-xs text-sage-deep">Fase 4</span>
                </Button>
              </div>
            </div>
          </section>
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Reveal delay={180}>
            <MetricCard icon={Eye} title="Visitas" />
          </Reveal>
          <Reveal delay={240}>
            <MetricCard icon={MessageCircle} title="Conversas" />
          </Reveal>
          <Reveal delay={300}>
            <MetricCard icon={Package} title="Produtos" />
          </Reveal>
        </div>
      </div>
    </>
  );
}
function BuyerHome({ user }: { user: DemoUser }) {
  const recommended = stores.filter(
    (store) => user.interesses.length === 0 || user.interesses.includes(store.category),
  );
  return (
    <>
      <Reveal>
        <section className="rounded-3xl bg-foreground p-6 text-background sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-sage-light">
            A sua área pessoal
          </p>
          <h1 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">
            Olá, {user.nome.split(" ")[0]}
          </h1>
          <p className="mt-3 text-background/70">Comece a descobrir lojas.</p>
        </section>
      </Reveal>
      <Reveal delay={80}>
        <section className="mt-5 rounded-3xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold">Os seus interesses</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {user.interesses.map((item) => (
              <span
                key={item}
                className="rounded-full bg-sage-soft px-3 py-1.5 text-sm text-sage-deep"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      </Reveal>
      <Reveal delay={120}>
        <section className="mt-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                Sugestões
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Lojas para si</h2>
            </div>
            <button
              onClick={() =>
                toast("Explorar lojas", { description: "Disponível nas próximas fases." })
              }
              className="text-sm font-semibold text-sage-deep"
            >
              Ver todas
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((store) => (
              <button
                key={store.id}
                onClick={() =>
                  toast(store.name, { description: "Vitrines exploráveis nas próximas fases." })
                }
                className="overflow-hidden rounded-2xl border border-border bg-card text-left"
              >
                <ProductImage
                  src={store.cover}
                  alt={store.name}
                  className="aspect-[16/9] rounded-none"
                />
                <div className="p-4">
                  <b>{store.name}</b>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {store.category} · {store.location}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </Reveal>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <EmptyCard
          icon={Heart}
          title="Favoritos"
          text="As lojas e produtos que guardar vão aparecer aqui."
        />
        <EmptyCard
          icon={MessageCircle}
          title="Conversas"
          text="As suas conversas com vendedores estarão reunidas aqui."
        />
      </div>
    </>
  );
}
function EmptyCard({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Heart;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-sage-soft text-sage-deep">
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      <Button
        className="mt-4"
        variant="outline"
        size="sm"
        onClick={() => title === "Favoritos" ? window.location.assign("/conta/favoritos") : toast(title, { description: "Disponível nas próximas fases." })}
      >
        Explorar
      </Button>
    </div>
  );
}

function HomePage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <AccountFrame active="home">
      {user.tipo === "vendedor" ? <SellerHome user={user} /> : <BuyerHome user={user} />}
    </AccountFrame>
  );
}

async function imageData(file?: File) {
  if (!file) return undefined;
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });
}
function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("Moda");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (user) {
      setName(user.nome);
      setAvatar(user.avatar || "");
      setPhone(user.negocio?.telefone || "");
      setBusinessName(user.negocio?.nomeComercial || "");
      setCategory(user.negocio?.categoria || "Moda");
      setDescription(user.negocio?.descricao || "");
      setSlug(user.negocio?.slug || "");
    }
  }, [user]);
  const changed =
    !!user &&
    (name !== user.nome ||
      avatar !== (user.avatar || "") ||
      phone !== (user.negocio?.telefone || "") ||
      (user.tipo === "vendedor" &&
        (businessName !== (user.negocio?.nomeComercial || "") ||
          category !== (user.negocio?.categoria || "Moda") ||
          description !== (user.negocio?.descricao || "") ||
          slug !== (user.negocio?.slug || ""))));
  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (user.tipo === "vendedor") {
        if (!/^[a-z0-9-]{3,40}$/.test(slug)) {
          throw new Error(
            "O link deve ter 3 a 40 caracteres, com letras minúsculas, números e hífenes.",
          );
        }
        const availability = await demoStore.checkSlugAvailability(slug);
        if (!availability.available) {
          throw new Error("Este endereço já está em uso. Escolha outro link para a sua vitrine.");
        }
      }
      const updatedUser = await updateProfile({
        nome: name.trim(),
        avatar: avatar || undefined,
        ...(user.tipo === "vendedor"
          ? {
              negocio: {
                nomeComercial: businessName.trim(),
                categoria: category,
                descricao: description,
                slug,
                telefone: phone,
              },
            }
          : {}),
      });
      await demoStore.syncProfile(updatedUser);
      toast("Perfil atualizado");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao guardar o perfil.");
    } finally {
      setSaving(false);
    }
  };
  const discard = () => {
    if (!user) return;
    setName(user.nome);
    setAvatar(user.avatar || "");
    setPhone(user.negocio?.telefone || "");
    setBusinessName(user.negocio?.nomeComercial || "");
    setCategory(user.negocio?.categoria || "Moda");
    setDescription(user.negocio?.descricao || "");
    setSlug(user.negocio?.slug || "");
  };
  if (!user) return null;
  return (
    <AccountFrame active="profile">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">A sua conta</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Perfil</h1>
        <p className="mt-2 text-muted-foreground">Actualize os seus dados pessoais e comerciais.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_.8fr]">
        <section className="space-y-5">
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
            <h2 className="font-display text-xl font-semibold">Informação pessoal</h2>
            <div className="mt-5 flex items-center gap-4">
              <div className="flex size-20 items-center justify-center overflow-hidden rounded-full bg-sage-soft font-semibold text-sage-deep">
                {avatar ? (
                  <img src={avatar} alt="" className="size-full object-cover" />
                ) : (
                  initials(name)
                )}
              </div>
              <div>
                <Label
                  htmlFor="profile-photo"
                  className="inline-flex h-9 cursor-pointer items-center rounded-full border border-border px-4 text-sm"
                >
                  Alterar fotografia
                </Label>
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    void imageData(e.target.files?.[0]).then((v) => v && setAvatar(v))
                  }
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  A imagem fica apenas neste navegador.
                </p>
                {avatar ? (
                  <button
                    type="button"
                    onClick={() => setAvatar("")}
                    className="mt-1 block text-xs text-sage-deep"
                  >
                    Remover fotografia
                  </button>
                ) : null}
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <Label htmlFor="profile-name">Nome</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 rounded-xl bg-card text-base"
              />
            </div>
            <div className="mt-4 space-y-2">
              <Label htmlFor="profile-phone">Telemóvel</Label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+244 923 000 000"
                className="h-12 rounded-xl bg-card text-base"
              />
            </div>
          </div>
          {user.tipo === "vendedor" ? (
            <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
              <h2 className="font-display text-xl font-semibold">Perfil comercial</h2>
              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="business-name-profile">Nome comercial</Label>
                  <Input
                    id="business-name-profile"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="h-12 rounded-xl bg-card text-base"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((item) => (
                      <button
                        key={item}
                        onClick={() => setCategory(item)}
                        className={cn(
                          "rounded-full border px-3 py-2 text-xs",
                          category === item
                            ? "border-sage bg-sage-soft text-sage-deep"
                            : "border-border",
                        )}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business-description">Descrição</Label>
                  <Textarea
                    id="business-description"
                    value={description}
                    maxLength={160}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-24 rounded-xl bg-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business-slug">Link exclusivo</Label>
                  <div className="flex overflow-hidden rounded-xl border border-border">
                    <span className="flex items-center bg-secondary px-3 text-xs text-muted-foreground">
                      {site.storeUrlBase}/
                    </span>
                    <Input
                      id="business-slug"
                      value={slug}
                      onChange={(e) => setSlug(demoAuth.slugify(e.target.value))}
                      className="h-12 rounded-none border-0 bg-card text-base"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>
        {user.tipo === "vendedor" ? (
          <aside className="h-fit overflow-hidden rounded-3xl border border-border bg-card">
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">
                Pré-visualização pública
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold">
                Como os compradores vão ver
              </h2>
            </div>
            <ProductImage src={stores[0].cover} alt="" className="aspect-[16/9] rounded-none" />
            <div className="p-5">
              <div className="flex items-center gap-3">
                <StoreAvatar
                  initials={
                    businessName
                      .split(/\\s+/)
                      .slice(0, 2)
                      .map((x) => x[0])
                      .join("")
                      .toUpperCase() || "?"
                  }
                  tone={stores[0].tone}
                />
                <div className="min-w-0">
                  <b className="block truncate">{businessName || "Nome da loja"}</b>
                  <p className="text-xs text-muted-foreground">{category}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {description || "A descrição comercial aparece aqui."}
              </p>
              <p className="mt-3 text-xs text-sage-deep">
                {site.storeUrlBase}/{slug}
              </p>
            </div>
          </aside>
        ) : null}
      </div>
      {changed ? (
        <div className="glass fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-2xl p-3 shadow-float sm:bottom-5">
          <span className="text-sm font-medium">Alterações por guardar</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={discard}>
              Descartar
            </Button>
            <Button size="sm" disabled={saving} onClick={() => void save()}>
              {saving ? "A guardar…" : "Guardar"}
            </Button>
          </div>
        </div>
      ) : null}
    </AccountFrame>
  );
}

function SettingsPage() {
  const { user, changePassword, signOut, deleteAccount } = useAuth();
  const { region, setRegion } = useRegion();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const updatePass = async () => {
    if (next.length < 8) {
      toast.error("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (next !== confirm) {
      toast.error("As senhas não coincidem.");
      return;
    }
    setBusy(true);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      toast("Senha actualizada.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível alterar a senha.");
    } finally {
      setBusy(false);
    }
  };
  const end = async () => {
    await signOut();
    toast("Sessão terminada");
    window.location.assign("/");
  };
  const remove = async () => {
    await deleteAccount();
    toast("Conta de demonstração apagada.");
    window.location.assign("/");
  };
  return (
    <AccountFrame active="settings">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-wide text-sage-deep">A sua conta</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Definições</h1>
        <p className="mt-2 text-muted-foreground">Gerir preferências e segurança da conta.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold">Região</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A moeda e a localização seguem a região escolhida.
          </p>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {regions.map((item) => (
              <button
                key={item.code}
                onClick={() => {
                  setRegion(item.code as RegionCode);
                  toast("Região: " + item.name);
                }}
                aria-pressed={region === item.code}
                className={cn(
                  "rounded-2xl border p-3 text-left",
                  region === item.code ? "border-sage bg-sage-soft" : "border-border",
                )}
              >
                <b className="block text-sm">{item.name}</b>
                <span className="text-xs text-muted-foreground">{item.city}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 border-t border-border pt-5">
            <Label>E-mail</Label>
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-border bg-secondary/50 px-3 py-3 text-sm">
              {user.email}
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-1 text-xs text-sage-deep">
                <Check className="size-3" />
                Verificado
              </span>
            </div>
          </div>
        </section>
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold">Alterar senha</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Defina uma nova senha para esta demonstração.
          </p>
          <div className="mt-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Senha actual</Label>
              <Input
                id="current-password"
                type="password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                className="h-12 rounded-xl bg-card text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next-password">Nova senha</Label>
              <Input
                id="next-password"
                type="password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                className="h-12 rounded-xl bg-card text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-next-password">Confirmar nova senha</Label>
              <Input
                id="confirm-next-password"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="h-12 rounded-xl bg-card text-base"
              />
            </div>
            <Button
              onClick={() => void updatePass()}
              disabled={busy || !current || !next || !confirm}
            >
              {busy ? "A guardar…" : "Guardar nova senha"}
            </Button>
          </div>
        </section>
        <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold">Sessão</h2>
          <p className="mt-2 text-sm text-muted-foreground">Termine a sessão neste navegador.</p>
          <Button variant="outline" className="mt-4" onClick={() => void end()}>
            <LogOut />
            Terminar sessão
          </Button>
        </section>
        <section className="rounded-3xl border border-destructive/30 bg-card p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold text-destructive">Zona de perigo</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Apagar a conta de demonstração e os seus dados guardados neste navegador.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="mt-4 border-destructive/40 text-destructive hover:bg-destructive/5"
              >
                <Trash2 />
                Apagar conta de demonstração
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Apagar conta de demonstração?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acção remove a conta e os seus dados locais. Não pode ser anulada.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => void remove()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Apagar conta
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      </div>
    </AccountFrame>
  );
}

export function AccountArea({ page }: { page: "home" | "profile" | "settings" }) {
  if (page === "home") return <HomePage />;
  if (page === "profile") return <ProfilePage />;
  return <SettingsPage />;
}
