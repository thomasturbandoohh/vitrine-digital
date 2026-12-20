import { ArrowRight, Menu } from "lucide-react";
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
import { regions, useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { comingSoon } from "./coming-soon";
import { Logo } from "./Logo";
import { SectionLink } from "./primitives";
import { RegionSelect, useRegionChange } from "./RegionSelect";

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

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="glass mx-auto flex h-14 max-w-[76rem] items-center gap-2 rounded-full pl-3 pr-2 sm:h-16 sm:pl-4 sm:pr-3">
        <SectionLink to="inicio" className="min-w-0 rounded-full pr-2" >
          <Logo />
        </SectionLink>

        <nav aria-label="Navegação principal" className="mx-auto hidden items-center gap-0.5 xl:flex">
          {navLinks.map((link) => (
            <SectionLink
              key={link.id}
              to={link.id}
              current={active === link.id}
              className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=true]:bg-foreground/6 aria-[current=true]:text-foreground"
            >
              {link.label}
            </SectionLink>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 xl:ml-0">
          <RegionSelect className="hidden lg:inline-flex" />
          <Button
            variant="ghost"
            className="hidden lg:inline-flex"
            onClick={() => comingSoon("Entrar na conta")}
          >
            Entrar
          </Button>
          <Button className="hidden sm:inline-flex" onClick={() => comingSoon("Criar minha loja")}>
            Criar minha loja
          </Button>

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
                {navLinks.map((link) => (
                  <SectionLink
                    key={link.id}
                    to={link.id}
                    onNavigate={() => setMenuOpen(false)}
                    className="flex items-center justify-between border-b border-border py-4 font-display text-lg font-semibold"
                  >
                    {link.label}
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </SectionLink>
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
                <Button size="xl" onClick={() => comingSoon("Criar minha loja")}>
                  Criar minha loja
                </Button>
                <Button size="xl" variant="outline" onClick={() => comingSoon("Entrar na conta")}>
                  Entrar
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
