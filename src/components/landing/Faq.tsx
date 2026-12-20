import { LifeBuoy } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

import { comingSoon } from "./coming-soon";
import { SectionHeading } from "./primitives";
import { Reveal } from "./Reveal";

const faqs = [
  {
    question: "O que é esta plataforma?",
    answer:
      "É um espaço de comércio digital onde vendedores criam vitrines próprias para apresentar os seus produtos e compradores descobrem lojas e conversam diretamente com quem vende.",
  },
  {
    question: "Como posso criar uma vitrine?",
    answer:
      "Cria a sua conta, personaliza a loja com nome, capa e cores, e publica os seus produtos. A criação de contas ficará disponível nas próximas fases da plataforma.",
  },
  {
    question: "Qualquer pessoa pode vender?",
    answer:
      "Sim. A plataforma foi pensada para pequenos negócios, criadores, lojas e marcas que queiram apresentar os seus produtos de forma profissional.",
  },
  {
    question: "Como os compradores entram em contacto comigo?",
    answer:
      "Através do chat da plataforma. O comprador abre uma conversa a partir da sua vitrine ou de um produto, e vocês combinam todos os detalhes por mensagem.",
  },
  {
    question: "Existe checkout para os produtos?",
    answer:
      "Não existe um checkout tradicional. As negociações de produtos acontecem no chat: comprador e vendedor acertam o pagamento e a entrega diretamente entre si.",
  },
  {
    question: "Como funcionam as assinaturas?",
    answer:
      "As assinaturas são um serviço separado das vendas de produtos. Servem para desbloquear capacidades adicionais na plataforma, nos planos Essencial, Profissional e Business. Os preços serão anunciados em breve.",
  },
  {
    question: "Posso personalizar a minha loja?",
    answer:
      "Sim. Pode definir o nome, a capa, as cores, a descrição e a organização dos produtos, para que a vitrine reflita a identidade do seu negócio.",
  },
  {
    question: "Posso utilizar a plataforma em Angola, Portugal e Brasil?",
    answer:
      "Sim. A plataforma está a ser preparada para estas três regiões. Pode escolher a sua no seletor de região, no topo e no rodapé da página.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Perguntas frequentes"
            title="Respostas claras antes de começar."
            description="Não encontrou o que procurava? A nossa equipa de suporte vai poder ajudar."
          />
          <Reveal className="mt-6" delay={100}>
            <Button variant="outline" onClick={() => comingSoon("Ajuda e suporte")}>
              <LifeBuoy />
              Falar com o suporte
            </Button>
          </Reveal>
        </div>

        <Reveal delay={100}>
          <Accordion type="single" collapsible defaultValue="faq-0" className="border-t border-border">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`} className="border-border">
                <AccordionTrigger className="gap-6 py-5 font-display text-base font-semibold hover:no-underline sm:text-lg [&>svg]:size-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-6 text-[15px] leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
