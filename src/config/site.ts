/**
 * Configuração central da plataforma.
 * O nome oficial ainda não está definido: basta alterar PLATFORM_NAME aqui.
 */
export const PLATFORM_NAME = "[NOME DA PLATAFORMA]";

export const site = {
  name: PLATFORM_NAME,
  /** Endereço demonstrativo usado nos links exclusivos das lojas. */
  storeUrlBase: "plataforma.app",
  description:
    "Crie a sua vitrine digital, apresente os seus produtos e converse diretamente com compradores em Angola, Portugal e Brasil.",
  /** Links das redes sociais: substituir "#" pelos endereços reais. */
  social: {
    instagram: "#",
    facebook: "#",
    linkedin: "#",
  },
} as const;

export const navLinks = [
  { id: "inicio", label: "Início" },
  { id: "vitrines", label: "Explorar vitrines" },
  { id: "funcionalidades", label: "Funcionalidades" },
  { id: "como-funciona", label: "Como funciona" },
  { id: "planos", label: "Planos" },
] as const;

export type SectionId = (typeof navLinks)[number]["id"];
