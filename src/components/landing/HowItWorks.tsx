import { Check, MessagesSquare, PackagePlus, Palette, UserPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { stores } from "@/data/catalog";
import { useRegion } from "@/hooks/use-region";
import { useScrollProgress } from "@/hooks/use-scroll-progress";

import { ProductImage, SectionHeading } from "./primitives";
import { Reveal } from "./Reveal";

type Step = {
  number: string;
  icon: LucideIcon;
  title: string;
  text: string;
  detail: ReactNode;
};

function Pill({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-11 items-center gap-2 rounded-full bg-secondary px-3 text-xs font-medium">
      {children}
    </div>
  );
}

function ProductDetail() {
  const { price } = useRegion();
  const product = stores[5].products[0];
  return (
    <Pill>
      <ProductImage src={product.image} alt="" className="size-7 rounded-full" />
      <span className="min-w-0 flex-1 truncate">{product.name}</span>
      <span className="shrink-0 text-muted-foreground">{price(product.price)}</span>
    </Pill>
  );
}

const steps: Step[] = [
  {
    number: "01",
    icon: UserPlus,
    title: "Crie a sua conta.",
    text: "Registe-se em poucos minutos e escolha a sua região.",
    detail: (
      <Pill>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">nome@exemplo.com</span>
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sage text-primary-foreground">
          <Check className="size-3" strokeWidth={3} />
        </span>
      </Pill>
    ),
  },
  {
    number: "02",
    icon: Palette,
    title: "Personalize a sua vitrine.",
    text: "Defina nome, capa, cores e a apresentação da sua loja.",
    detail: (
      <Pill>
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-5 rounded-full bg-sage" />
          <span className="size-5 rounded-full bg-foreground" />
          <span className="size-5 rounded-full bg-sand-deep" />
        </span>
        <span className="min-w-0 flex-1 truncate text-right text-muted-foreground">Cores da loja</span>
      </Pill>
    ),
  },
  {
    number: "03",
    icon: PackagePlus,
    title: "Publique os seus produtos.",
    text: "Adicione fotografias, variações e preços de cada produto.",
    detail: <ProductDetail />,
  },
  {
    number: "04",
    icon: MessagesSquare,
    title: "Receba clientes e converse com eles.",
    text: "Os interessados escrevem-lhe e combinam tudo no chat.",
    detail: (
      <Pill>
        <span className="rounded-full bg-foreground px-2.5 py-1 text-background">Ainda disponível?</span>
        <span className="min-w-0 flex-1 truncate text-right text-muted-foreground">Sim!</span>
      </Pill>
    ),
  },
];

export function HowItWorks() {
  const ref = useScrollProgress<HTMLOListElement>(0.8);

  return (
    <section id="como-funciona" className="bg-card py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow="Como funciona"
          title="Da conta criada à primeira conversa, em quatro passos."
          align="center"
        />

        <ol ref={ref} className="relative mt-14 grid gap-8 lg:mt-16 lg:grid-cols-4 lg:gap-6">
          {/* Linha de progresso: vertical no mobile, horizontal no desktop. */}
          <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-px bg-border lg:hidden">
            <span
              className="block h-full w-full origin-top bg-sage"
              style={{ transform: "scaleY(var(--p, 0))" }}
            />
          </span>
          <span
            aria-hidden="true"
            className="absolute left-6 right-6 top-6 hidden h-px bg-border lg:block"
          >
            <span
              className="block h-full w-full origin-left bg-sage"
              style={{ transform: "scaleX(var(--p, 0))" }}
            />
          </span>

          {steps.map((step, index) => (
            <li key={step.number} className="relative">
              <Reveal
                delay={index * 110}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 lg:block"
              >
                <span className="relative z-10 flex size-12 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-soft">
                  <step.icon className="size-5" strokeWidth={1.75} />
                </span>
                <div className="lg:mt-7 lg:pr-4">
                  <p className="font-display text-sm font-bold text-sage">{step.number}</p>
                  <h3 className="mt-1.5 text-lg font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
                  <div className="mt-5 max-w-64">{step.detail}</div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
