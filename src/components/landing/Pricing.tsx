import { Check, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useRegion } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./primitives";
import { Reveal } from "./Reveal";

type Plan = {
  name: string;
  summary: string;
  /** Preço editável: enquanto for null aparece "Disponível em breve". */
  price: string | null;
  highlighted: boolean;
  features: string[];
};

const planSlugs: Record<string, string> = {
  Essencial: "essencial",
  Profissional: "profissional",
  Business: "business",
};

const plans: Plan[] = [
  {
    name: "Essencial",
    summary: "Para dar os primeiros passos no digital.",
    price: null,
    highlighted: false,
    features: [
      "Uma vitrine digital",
      "Catálogo de produtos com fotografias",
      "Chat com compradores",
      "Link exclusivo da loja",
      "Perfil comercial",
    ],
  },
  {
    name: "Profissional",
    summary: "Para negócios que querem crescer.",
    price: null,
    highlighted: true,
    features: [
      "Tudo do plano Essencial",
      "Personalização avançada da loja",
      "Variações de produtos",
      "Mensagens personalizadas",
      "Estatísticas comerciais",
      "Ferramentas de divulgação",
    ],
  },
  {
    name: "Business",
    summary: "Para marcas e equipas com mais volume.",
    price: null,
    highlighted: false,
    features: [
      "Tudo do plano Profissional",
      "Várias vitrines na mesma conta",
      "Acesso para a equipa",
      "Estatísticas detalhadas",
      "Suporte prioritário",
    ],
  },
];

export function Pricing() {
  const { regionName } = useRegion();

  return (
    <section id="planos" className="bg-card py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow="Planos e assinaturas"
          title="Um plano para cada fase do seu negócio."
          description="As assinaturas desbloqueiam capacidades adicionais na plataforma. Os preços serão anunciados em breve."
          align="center"
        />

        <div className="mt-12 grid items-stretch gap-5 lg:mt-16 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <Reveal
              key={plan.name}
              delay={index * 100}
              className={cn(plan.highlighted && "lg:-my-4")}
            >
              <div
                className={cn(
                  "flex h-full flex-col rounded-[1.75rem] border p-7 transition-shadow duration-300 sm:p-8",
                  plan.highlighted
                    ? "border-foreground bg-foreground text-background shadow-float"
                    : "border-border bg-background hover:shadow-soft",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  {plan.highlighted ? (
                    <span className="rounded-full bg-sage-light px-2.5 py-1 text-xs font-semibold text-foreground">
                      Recomendado
                    </span>
                  ) : null}
                </div>
                <p
                  className={cn(
                    "mt-2 text-[15px]",
                    plan.highlighted ? "text-background/70" : "text-muted-foreground",
                  )}
                >
                  {plan.summary}
                </p>

                <div
                  className={cn(
                    "mt-7 border-y py-6",
                    plan.highlighted ? "border-background/15" : "border-border",
                  )}
                >
                  <p className="font-display text-[1.75rem] font-bold leading-none tracking-tight">
                    {plan.price ?? "Disponível em breve"}
                  </p>
                  <p
                    className={cn(
                      "mt-2 text-sm",
                      plan.highlighted ? "text-background/60" : "text-muted-foreground",
                    )}
                  >
                    {plan.price ? "por mês" : `Preço a anunciar para ${regionName}`}
                  </p>
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-[15px]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          plan.highlighted ? "text-sage-light" : "text-sage",
                        )}
                        strokeWidth={2.5}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  size="lg"
                  variant={plan.highlighted ? "inverse" : "outline"}
                  className="mt-8 w-full"
                  onClick={() =>
                    window.location.assign(
                      `/criar-conta?tipo=vendedor&plano=${planSlugs[plan.name] ?? "essencial"}`,
                    )
                  }
                >
                  Quero o plano {plan.name}
                </Button>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mx-auto mt-12 max-w-3xl lg:mt-16">
          <p className="flex items-start gap-3 rounded-2xl bg-sand px-5 py-4 text-sm leading-relaxed">
            <Info className="mt-0.5 size-4 shrink-0 text-sage-deep" />
            <span>
              A assinatura é um serviço da plataforma, separado das vendas. A compra de produtos é
              sempre combinada diretamente no chat entre comprador e vendedor.
            </span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
