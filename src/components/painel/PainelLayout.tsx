import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  BarChart3,
  Bell,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Package,
  Settings,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { DemoBadge } from "@/components/account/DemoBadge";
import { Logo } from "@/components/landing/Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth-context";
import { useMyStore } from "@/hooks/use-my-store";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export type PanelPage =
  "home" | "vitrine" | "produtos" | "conversas" | "estatisticas" | "divulgacao";
const navItems = [
  { key: "home" as const, label: "Início", href: "/painel", icon: LayoutDashboard },
  { key: "vitrine" as const, label: "A minha vitrine", href: "/painel/vitrine", icon: Store },
  {
    key: "produtos" as const,
    label: "Produtos",
    href: "/painel/produtos",
    icon: Package,
    phase: "Fase 4",
  },
  {
    key: "conversas" as const,
    label: "Conversas",
    href: "/painel/conversas",
    icon: MessageCircle,
    phase: "Fase 6",
  },
  {
    key: "estatisticas" as const,
    label: "Estatísticas",
    href: "/painel/estatisticas",
    icon: BarChart3,
    phase: "Fase 8",
  },
  {
    key: "divulgacao" as const,
    label: "Divulgação",
    href: "/painel/divulgacao",
    icon: Megaphone,
    phase: "Fase 8",
  },
];
const titles: Record<PanelPage, string> = {
  home: "Início",
  vitrine: "A minha vitrine",
  produtos: "Produtos",
  conversas: "Conversas",
  estatisticas: "Estatísticas",
  divulgacao: "Divulgação",
};
function userInitials(value: string): string {
  return (
    value
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "V"
  );
}
function navLink(item: (typeof navItems)[number], active: boolean, compact = false) {
  const Icon = item.icon;
  return (
    <a
      key={item.key}
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        active
          ? "bg-foreground/5 font-semibold text-foreground"
          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
        compact && "px-2.5 py-2",
      )}
    >
      <Icon className="size-[18px] shrink-0" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.phase && (
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {item.phase}
        </span>
      )}
    </a>
  );
}

export function PainelLayout({
  currentPage,
  children,
}: {
  currentPage: PanelPage;
  children: ReactNode;
}) {
  const { user, status, signOut } = useAuth();
  const { snapshot: storeSnapshot } = useMyStore();
  const [moreOpen, setMoreOpen] = useState(false);
  const slug = storeSnapshot?.draft.slug || user?.negocio?.slug || "atelier-mwana";

  useEffect(() => {
    if (status === "guest") window.location.replace("/entrar");
    if (user && !user.onboardingConcluido) window.location.replace("/onboarding");
    if (user?.tipo === "comprador") {
      toast("Painel exclusivo", { description: "O painel é exclusivo para contas de vendedor." });
      window.location.replace("/conta");
    }
  }, [status, user]);

  const endSession = async () => {
    await signOut();
    toast("Sessão terminada.");
    window.location.assign("/");
  };
  const openPublic = () => window.open("/loja/" + slug, "_blank", "noopener,noreferrer");
  if (status === "loading" || !user || user.tipo !== "vendedor") {
    return (
      <main className="min-h-screen bg-background p-5 sm:p-8">
        <div className="mx-auto max-w-6xl animate-pulse space-y-5">
          <div className="h-14 rounded-2xl bg-secondary" />
          <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
            <div className="h-[34rem] rounded-3xl bg-secondary" />
            <div className="h-[34rem] rounded-3xl bg-secondary" />
          </div>
        </div>
      </main>
    );
  }

  const publicLink = (
    <button
      onClick={openPublic}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
    >
      <ExternalLink className="size-[18px]" /> Ver vitrine pública
    </button>
  );
  const accountLinks = (
    <>
      <a
        href="/conta/perfil"
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      >
        <User className="size-[18px]" /> Perfil
      </a>
      <a
        href="/conta/definicoes"
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
      >
        <Settings className="size-[18px]" /> Definições
      </a>
    </>
  );
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-border bg-background px-4 py-5 lg:flex">
        <a href="/" className="mb-7 px-2">
          <Logo />
        </a>
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sage-soft text-sm font-semibold text-sage-deep">
            {storeSnapshot?.draft.logo ? (
              <img src={storeSnapshot.draft.logo} alt="" className="size-full object-cover" />
            ) : (
              userInitials(
                storeSnapshot?.draft.nomeComercial || user.negocio?.nomeComercial || user.nome,
              )
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {storeSnapshot?.draft.nomeComercial || user.negocio?.nomeComercial || "A minha loja"}
            </span>
            <span
              className={cn(
                "mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                storeSnapshot?.published
                  ? "bg-sage-soft text-sage-deep"
                  : "bg-sand text-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  storeSnapshot?.published ? "bg-sage" : "bg-sand-deep",
                )}
              />
              {storeSnapshot?.published ? "Publicada" : "Rascunho"}
            </span>
          </span>
        </div>
        <nav aria-label="Navegação do painel" className="space-y-1">
          {navItems.map((item) => (
            <div key={item.key}>{navLink(item, currentPage === item.key)}</div>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-border pt-4">
          {publicLink}
          {accountLinks}
          <div className="mt-4 rounded-2xl bg-sand/70 p-3">
            <p className="text-xs font-semibold">Plano Essencial · demonstração</p>
            <a
              href="/#planos"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-sage-deep"
            >
              Ver planos <ChevronRight className="size-3" />
            </a>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between gap-3 px-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <a href="/" className="lg:hidden">
              <Logo className="[&_svg]:size-7 [&_span]:text-sm" />
            </a>
            <div className="hidden text-sm text-muted-foreground lg:block">
              <a href="/painel" className="hover:text-foreground">
                Painel
              </a>
              <span className="mx-2">/</span>
              <span className="font-semibold text-foreground">{titles[currentPage]}</span>
            </div>
            <div className="lg:hidden text-sm font-semibold">{titles[currentPage]}</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <DemoBadge compact />
            <button
              type="button"
              onClick={() =>
                toast("Notificações", { description: "Notificações nas próximas fases." })
              }
              aria-label="Notificações"
              className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/5"
            >
              <Bell className="size-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-sage-soft text-xs font-semibold text-sage-deep">
                  {user.avatar ? (
                    <img src={user.avatar} alt="" className="size-full object-cover" />
                  ) : (
                    userInitials(user.nome)
                  )}
                </span>
                <span className="hidden max-w-24 truncate text-sm font-medium sm:block">
                  {user.nome.split(" ")[0]}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-2xl p-2">
                <div className="px-2 py-2">
                  <p className="text-sm font-semibold">{user.nome}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => window.location.assign("/conta/perfil")}>
                  <User className="size-4" /> Perfil
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.assign("/conta/definicoes")}>
                  <Settings className="size-4" /> Definições
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.assign("/")}>
                  <ExternalLink className="size-4" /> Ver landing page
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void endSession()} className="text-destructive">
                  <LogOut className="size-4" /> Terminar sessão
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-7 sm:px-7 sm:pt-9 lg:px-9 lg:pb-10">
          {children}
        </main>
      </div>

      <nav
        aria-label="Navegação móvel do painel"
        className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-2xl p-2 shadow-float lg:hidden"
      >
        {navItems.slice(0, 3).map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={currentPage === item.key ? "page" : undefined}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl py-2 text-[11px]",
                currentPage === item.key
                  ? "bg-sage-soft font-semibold text-sage-deep"
                  : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" />
              {item.key === "vitrine" ? "Vitrine" : item.label}
            </a>
          );
        })}
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button className="flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] text-muted-foreground">
              <Menu className="size-5" /> Mais
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85vh] rounded-t-3xl px-5 pb-8">
            <SheetHeader>
              <SheetTitle>Mais opções</SheetTitle>
              <SheetDescription>Outras áreas da sua conta de vendedor.</SheetDescription>
            </SheetHeader>
            <div className="mt-5 space-y-1">
              {navItems.slice(3).map((item) => (
                <div key={item.key} onClick={() => setMoreOpen(false)}>
                  {navLink(item, currentPage === item.key, true)}
                </div>
              ))}
              {publicLink}
              {accountLinks}
              <button
                onClick={() => void endSession()}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-destructive hover:bg-destructive/5"
              >
                <LogOut className="size-[18px]" /> Terminar sessão
              </button>
              <a
                href="/#planos"
                className="mt-4 flex items-center justify-between rounded-2xl bg-sand p-4 text-sm"
              >
                <span>
                  <b>Plano Essencial</b>
                  <span className="block text-xs text-muted-foreground">Demonstração</span>
                </span>
                <ChevronRight className="size-4" />
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
