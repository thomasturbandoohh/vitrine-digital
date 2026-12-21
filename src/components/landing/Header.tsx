import { ArrowRight, Menu, LogOut } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navLinks } from "@/config/site";
import { useAuth } from "@/lib/auth-context";
import type { DemoUser } from "@/lib/demo-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { regions, useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";
import { SectionLink } from "./primitives";
import { CommandSearch } from "@/components/explorar/CommandSearch";
import { RegionSelect, useRegionChange } from "./RegionSelect";

function userInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function AccountMenu({ user, onSignOut }: { user: DemoUser; onSignOut: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-10 items-center gap-2 rounded-full border border-border bg-card/80 p-1 pr-3 text-sm font-medium transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-sage-soft text-xs font-semibold text-sage-deep">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="size-full object-cover" />
            ) : (
              userInitials(user.nome)
            )}
          </span>
          <span className="hidden max-w-24 truncate sm:inline">{user.nome.split(" ")[0]}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-2xl p-2">
        <DropdownMenuLabel className="px-2 py-2">
          <span className="block text-sm font-semibold">{user.nome}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => window.location.assign("/conta")}>
          A minha conta
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => window.location.assign("/conta/perfil")}>
          Perfil
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onSignOut} className="text-destructive">
          <LogOut className="size-4" />
          Terminar sessão
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Indica qual a secção visível, para destacar o link correspondente. */
function useActiveSection() {
  const [active, setActive] = useState<string>("inicio");

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return active;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection();
  const { region } = useRegion();
  const changeRegion = useRegionChange();
  const { user, status, signOut } = useAuth();
  const handleSignOut = async () => {
    await signOut();
    toast("Sessão terminada.");
    window.location.assign("/");
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="glass mx-auto flex h-14 max-w-[76rem] items-center gap-2 rounded-full pl-3 pr-2 sm:h-16 sm:pl-4 sm:pr-3">
        <SectionLink to="inicio" className="min-w-0 rounded-full pr-2">
          <Logo />
        </SectionLink>

        <nav
          aria-label="Navegação principal"
          className="mx-auto hidden items-center gap-0.5 xl:flex"
        >
          {navLinks.map((link) => link.id === "vitrines" ? (
            <a key={link.id} href="/explorar" className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">{link.label}</a>
          ) : (
            <SectionLink key={link.id} to={link.id} current={active === link.id} className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=true]:bg-foreground/6 aria-[current=true]:text-foreground">{link.label}</SectionLink>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 xl:ml-0">\n          <CommandSearch />
          <RegionSelect className="hidden lg:inline-flex" />
          {status === "authenticated" && user ? (
            <AccountMenu user={user} onSignOut={() => void handleSignOut()} />
          ) : (
            <>
              <Button
                variant="ghost"
                className="hidden lg:inline-flex"
                onClick={() => window.location.assign("/entrar")}
              >
                Entrar
              </Button>
              <Button
                className="hidden sm:inline-flex"
                onClick={() => window.location.assign("/criar-conta?tipo=vendedor")}
              >
                Criar minha vitrine
              </Button>
            </>
          )}

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Abrir menu">
                <Menu className="size-5!" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-full max-w-none flex-col gap-0 border-l bg-background p-6 sm:max-w-sm"
            >
              <SheetTitle className="pr-8">
                <Logo />
              </SheetTitle>
              <SheetDescription className="sr-only">Menu de navegação</SheetDescription>

              <nav aria-label="Navegação" className="mt-8 flex flex-col">
                {navLinks.map((link) => link.id === "vitrines" ? (
                  <a key={link.id} href="/explorar" onClick={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-border py-4 font-display text-lg font-semibold">{link.label}<ArrowRight className="size-4 text-muted-foreground"/></a>
                ) : (
                  <SectionLink key={link.id} to={link.id} onNavigate={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-border py-4 font-display text-lg font-semibold">{link.label}<ArrowRight className="size-4 text-muted-foreground"/></SectionLink>
                ))}
              </nav>

              <div className="mt-8">
                <p className="text-xs font-medium text-muted-foreground">Região</p>
                <div className="mt-2 grid grid-cols-3 gap-1 rounded-full bg-secondary p-1">
                  {regions.map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      aria-pressed={region === r.code}
                      onClick={() => changeRegion(r.code)}
                      className={cn(
                        "h-10 cursor-pointer rounded-full text-sm font-medium transition-colors",
                        region === r.code
                          ? "bg-card text-foreground shadow-soft"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-auto flex flex-col gap-2 pt-8">
                {status === "authenticated" && user ? (
                  <>
                    <Button
                      size="xl"
                      onClick={() => {
                        setMenuOpen(false);
                        window.location.assign("/conta");
                      }}
                    >
                      A minha conta
                    </Button>
                    <Button
                      size="xl"
                      variant="outline"
                      onClick={() => {
                        setMenuOpen(false);
                        window.location.assign("/conta/perfil");
                      }}
                    >
                      Perfil
                    </Button>
                    <Button size="xl" variant="ghost" onClick={() => void handleSignOut()}>
                      Terminar sessão
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      size="xl"
                      onClick={() => window.location.assign("/criar-conta?tipo=vendedor")}
                    >
                      Criar minha vitrine
                    </Button>
                    <Button
                      size="xl"
                      variant="outline"
                      onClick={() => window.location.assign("/entrar")}
                    >
                      Entrar
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
