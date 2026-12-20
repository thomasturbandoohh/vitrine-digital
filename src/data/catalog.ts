import cAcessorios from "@/assets/c-acessorios.jpg.asset.json";
import cAlimentacao from "@/assets/c-alimentacao.jpg.asset.json";
import cBeleza from "@/assets/c-beleza.jpg.asset.json";
import cCasa from "@/assets/c-casa.jpg.asset.json";
import cModa from "@/assets/c-moda.jpg.asset.json";
import cTech from "@/assets/c-tech.jpg.asset.json";
import pAlmofada from "@/assets/p-almofada.jpg.asset.json";
import pAuscultadores from "@/assets/p-auscultadores.jpg.asset.json";
import pBolachas from "@/assets/p-bolachas.jpg.asset.json";
import pBrincos from "@/assets/p-brincos.jpg.asset.json";
import pCafe from "@/assets/p-cafe.jpg.asset.json";
import pCandeeiro from "@/assets/p-candeeiro.jpg.asset.json";
import pColar from "@/assets/p-colar.jpg.asset.json";
import pColuna from "@/assets/p-coluna.jpg.asset.json";
import pCreme from "@/assets/p-creme.jpg.asset.json";
import pMala from "@/assets/p-mala.jpg.asset.json";
import pMel from "@/assets/p-mel.jpg.asset.json";
import pOculos from "@/assets/p-oculos.jpg.asset.json";
import pOleo from "@/assets/p-oleo.jpg.asset.json";
import pRelogio from "@/assets/p-relogio.jpg.asset.json";
import pSandalias from "@/assets/p-sandalias.jpg.asset.json";
import pSerum from "@/assets/p-serum.jpg.asset.json";
import pVaso from "@/assets/p-vaso.jpg.asset.json";
import pVestido from "@/assets/p-vestido.jpg.asset.json";

/** Conteúdo demonstrativo: lojas e produtos fictícios, sem marcas reais. */

export type Product = {
  id: string;
  name: string;
  /** Preço demonstrativo, base em euros; convertido pela região escolhida. */
  price: number;
  image: string;
};

export type Store = {
  id: string;
  name: string;
  initials: string;
  /** Classes de cor do avatar. */
  tone: string;
  category: string;
  location: string;
  slug: string;
  description: string;
  cover: string;
  products: [Product, Product, Product];
};

const tones = {
  ink: "bg-foreground text-background",
  sage: "bg-sage text-primary-foreground",
  sand: "bg-sand-deep text-foreground",
} as const;

export const stores: [Store, Store, Store, Store, Store, Store] = [
  {
    id: "moda",
    name: "Atelier Mwana",
    initials: "AM",
    tone: tones.ink,
    category: "Moda",
    location: "Luanda",
    slug: "atelier-mwana",
    description: "Peças em linho e algodão, feitas em pequenas séries.",
    cover: cModa.url,
    products: [
      { id: "vestido", name: "Vestido de linho", price: 68, image: pVestido.url },
      { id: "mala", name: "Mala de palha", price: 45, image: pMala.url },
      { id: "sandalias", name: "Sandálias de couro", price: 39, image: pSandalias.url },
    ],
  },
  {
    id: "tecnologia",
    name: "Ponto Circuito",
    initials: "PC",
    tone: tones.sage,
    category: "Tecnologia",
    location: "Lisboa",
    slug: "ponto-circuito",
    description: "Áudio e acessórios para o dia a dia digital.",
    cover: cTech.url,
    products: [
      { id: "auscultadores", name: "Auscultadores sem fios", price: 89, image: pAuscultadores.url },
      { id: "relogio", name: "Relógio inteligente", price: 120, image: pRelogio.url },
      { id: "coluna", name: "Coluna portátil", price: 54, image: pColuna.url },
    ],
  },
  {
    id: "beleza",
    name: "Flor de Baobá",
    initials: "FB",
    tone: tones.sand,
    category: "Beleza",
    location: "São Paulo",
    slug: "flor-de-baoba",
    description: "Cuidados de pele naturais, preparados em pequenos lotes.",
    cover: cBeleza.url,
    products: [
      { id: "serum", name: "Sérum facial", price: 28, image: pSerum.url },
      { id: "creme", name: "Creme hidratante", price: 22, image: pCreme.url },
      { id: "oleo", name: "Óleo corporal", price: 19, image: pOleo.url },
    ],
  },
  {
    id: "alimentacao",
    name: "Celeiro Dona Lúcia",
    initials: "CL",
    tone: tones.ink,
    category: "Alimentação",
    location: "Benguela",
    slug: "celeiro-dona-lucia",
    description: "Café, mel e doces artesanais de produtores locais.",
    cover: cAlimentacao.url,
    products: [
      { id: "cafe", name: "Café torrado", price: 12, image: pCafe.url },
      { id: "mel", name: "Mel silvestre", price: 9, image: pMel.url },
      { id: "bolachas", name: "Bolachas artesanais", price: 7, image: pBolachas.url },
    ],
  },
  {
    id: "acessorios",
    name: "Fio Dourado",
    initials: "FD",
    tone: tones.sand,
    category: "Acessórios",
    location: "Porto",
    slug: "fio-dourado",
    description: "Joalharia delicada e acessórios para todos os dias.",
    cover: cAcessorios.url,
    products: [
      { id: "brincos", name: "Brincos dourados", price: 35, image: pBrincos.url },
      { id: "oculos", name: "Óculos de sol", price: 48, image: pOculos.url },
      { id: "colar", name: "Colar com pendente", price: 42, image: pColar.url },
    ],
  },
  {
    id: "casa",
    name: "Estúdio Barro",
    initials: "EB",
    tone: tones.sage,
    category: "Casa e decoração",
    location: "Rio de Janeiro",
    slug: "estudio-barro",
    description: "Cerâmica e têxteis feitos à mão para a sua casa.",
    cover: cCasa.url,
    products: [
      { id: "vaso", name: "Vaso de cerâmica", price: 32, image: pVaso.url },
      { id: "candeeiro", name: "Candeeiro de mesa", price: 75, image: pCandeeiro.url },
      { id: "almofada", name: "Almofada de linho", price: 24, image: pAlmofada.url },
    ],
  },
];
