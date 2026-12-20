import { ArrowRight, Facebook, Instagram, Linkedin } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CSSProperties, MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import { PLATFORM_NAME, navLinks, site } from "@/config/site";
import { stores } from "@/data/catalog";

import { comingSoon } from "./coming-soon";
import { Logo } from "./Logo";
import { ProductImage, SectionLink } from "./primitives";
import { RegionSelect } from "./RegionSelect";
import { Reveal } from "./Reveal";
import { scrollToSection } from "./scroll";

type FooterItem = { label: string; section?: string };

const columns: { title: string; items: FooterItem[] }[] = [
  {
    title: "Navegação",
    items: navLinks.map((link) => ({ label: link.label, section: link.id })),
  },
  {
    title: "Funcionalidades",
    items: [
      { label: "Vitrines digitais", section: "funcionalidades" },
      { label: "Gestão de produtos", section: "funcionalidades" },
      { label: "Chat e compras", section: "chat" },
      { label: "Estatísticas", section: "funcionalidades" },
    ],
  },
  {
    title: "Para vendedores",
    items: [
      { label: "Criar minha vitrine" },
      { label: "Como funciona", section: "como-funciona" },
      { label: "Planos", section: "planos" },
    ],
  },
  {
    title: "Para compradores",
    items: [
      { label: "Explorar vitrines", section: "vitrines" },
      { label: "Conversar com vendedores", section: "chat" },
      { label: "Perguntas frequentes", section: "faq" },
    ],
  },
  {
    title: "Suporte",
    items: [
      { label: "Ajuda e suporte" },
      { label: "Termos e condições" },
      { label: "Política de privacidade" },
    ],
  },
];

const socials: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Instagram", href: site.social.instagram, icon: Instagram },
  { label: "Facebook", href: site.social.facebook, icon: Facebook },
  { label: "LinkedIn", href: site.social.linkedin, icon: Linkedin },
];

const linkClass =
  "block cursor-pointer text-left text-sm leading-6 text-background/65 transition-colors hover:text-background";

function FooterLink({ item }: { item: FooterItem }) {
  if (item.section) {
    return (
      <SectionLink to={item.section} className={linkClass}>
        {item.label}
      </SectionLink>
    );
  }
  return (
    <button type="button" className={linkClass} onClick={() => comingSoon(item.label)}>
      {item.label}
    </button>
  );
}

function FinalCta() {
  const left = stores[4].products[0];
  const right = stores[5].products[1];
  return (
    <div className="container-page">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-sand to-sage-soft px-6 py-16 text-center sm:rounded-[2.75rem] sm:py-24">
          <div className="absolute left-10 top-14 hidden w-36 xl:block">
            <div className="float-slow glass rounded-3xl p-2">
              <ProductImage src={left.image} alt="" className="rounded-2xl" />
            </div>
          </div>
          <div className="absolute bottom-12 right-12 hidden w-40 xl:block">
            <div
              className="float-slow glass rounded-3xl p-2"
              style={{ "--float-delay": "-4s" } as CSSProperties}
            >
              <ProductImage src={right.image} alt="" className="rounded-2xl" />
            </div>
          </div>
          <div className="relative">
            <h2 className="mx-auto max-w-3xl text-3xl font-bold leading-[1.08] sm:text-5xl">
              O seu próximo passo no comércio digital começa aqui.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Crie a sua vitrine, apresente os seus produtos e comece a conversar com novos
              clientes.
            </p>
            <div className="mx-auto mt-8 flex max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
              <Button
                size="xl"
                onClick={() => window.location.assign("/criar-conta?tipo=vendedor")}
              >
                Criar minha vitrine
                <ArrowRight />
              </Button>
              <Button size="xl" variant="outline" onClick={() => scrollToSection("vitrines")}>
                Explorar vitrines
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export function Footer() {
  const onSocialClick = (event: MouseEvent<HTMLAnchorElement>, href: string, label: string) => {
    if (href === "#") {
      event.preventDefault();
      comingSoon(label);
    }
  };

  return (
    <>
      <FinalCta />
      <footer className="mt-16 bg-foreground text-background sm:mt-24">
        <div className="container-page py-14 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div>
              <Logo inverse />
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-background/65">
                Vitrines digitais independentes para apresentar produtos, descobrir lojas e
                aproximar compradores e vendedores através de conversas.
              </p>
              <div className="mt-6 flex items-center gap-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    onClick={(event) => onSocialClick(event, social.href, social.label)}
                    className="flex size-10 items-center justify-center rounded-full border border-background/20 text-background/80 transition-colors hover:border-background/40 hover:bg-background/10 hover:text-background"
                  >
                    <social.icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {columns.map((column) => (
                <div key={column.title}>
                  <p className="text-sm font-semibold">{column.title}</p>
                  <ul className="mt-4 space-y-3">
                    {column.items.map((item) => (
                      <li key={item.label}>
                        <FooterLink item={item} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-5 border-t border-background/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-background/60">
              © {new Date().getFullYear()} {PLATFORM_NAME}. Todos os direitos reservados.
            </p>
            <RegionSelect inverse align="start" className="w-fit" />
          </div>
        </div>
      </footer>
    </>
  );
}
