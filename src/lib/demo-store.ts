import { stores } from "@/data/catalog";
import { regions } from "@/hooks/use-region";
import { demoAuth } from "@/lib/demo-auth";
import type { DemoUser } from "@/lib/demo-auth";

export type StoreAccent = "salvia" | "oliva" | "terracota" | "areia" | "grafite" | "vinho";
export type CoverStyle = "larga" | "compacta" | "sem-capa";
export type ProductLayout = "grelha" | "grelha-grande" | "lista";
export type StoreSectionId = "destaques" | "produtos" | "sobre" | "horario" | "contactos";
export type WeekDay = "segunda" | "terca" | "quarta" | "quinta" | "sexta" | "sabado" | "domingo";

export type DayHours = { aberto: boolean; abertura: string; fecho: string };
export type DemoStorefront = {
  id: string;
  ownerId: string;
  slug: string;
  nomeComercial: string;
  categoria: string;
  descricaoCurta: string;
  sobre: string;
  logo?: string | undefined;
  capa?: string | undefined;
  capaPosicao: number;
  aparencia: {
    corDestaque: StoreAccent;
    estiloCapa: CoverStyle;
    layoutProdutos: ProductLayout;
    fundo: "off-white" | "branco" | "areia";
    cantos: "suaves" | "discretos";
  };
  informacoes: {
    cidade: string;
    bairro?: string;
    horario: Record<WeekDay, DayHours>;
    entregas: Array<"entrega-local" | "levantamento" | "envio-nacional">;
    pagamentosAceites: string[];
    redes: { instagram?: string; facebook?: string; tiktok?: string; site?: string };
  };
  seccoes: Array<{ id: StoreSectionId; visivel: boolean }>;
  mensagemBoasVindas?: string;
  estado: "rascunho" | "publicada";
  publicadaEm?: string | undefined;
  atualizadaEm: string;
};

export type StoreSnapshot = { draft: DemoStorefront; published: DemoStorefront | null };
export type SlugCheck = { available: boolean; suggestions: string[] };

const PREFIX = "demo:store:";
const DAYS: WeekDay[] = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];
const CATEGORIES = [
  "Moda",
  "Tecnologia",
  "Beleza",
  "Alimentação",
  "Acessórios",
  "Casa e decoração",
];
const RESERVED = stores.map((item) => item.slug);

function wait(): Promise<void> {
  return new Promise((resolve) =>
    window.setTimeout(resolve, 400 + Math.floor(Math.random() * 401)),
  );
}
function localStorageSafe(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function readSnapshot(ownerId: string): StoreSnapshot | null {
  try {
    const raw = localStorageSafe()?.getItem(PREFIX + ownerId);
    return raw ? (JSON.parse(raw) as StoreSnapshot) : null;
  } catch {
    return null;
  }
}
function writeSnapshot(ownerId: string, snapshot: StoreSnapshot): void {
  try {
    localStorageSafe()?.setItem(PREFIX + ownerId, JSON.stringify(snapshot));
  } catch {
    throw new Error(
      "Imagem demasiado grande para o modo demonstração. Tente uma imagem mais leve.",
    );
  }
}
function emptyHours(): Record<WeekDay, DayHours> {
  return {
    segunda: { aberto: true, abertura: "09:00", fecho: "18:00" },
    terca: { aberto: true, abertura: "09:00", fecho: "18:00" },
    quarta: { aberto: true, abertura: "09:00", fecho: "18:00" },
    quinta: { aberto: true, abertura: "09:00", fecho: "18:00" },
    sexta: { aberto: true, abertura: "09:00", fecho: "18:00" },
    sabado: { aberto: true, abertura: "09:00", fecho: "13:00" },
    domingo: { aberto: false, abertura: "09:00", fecho: "13:00" },
  };
}
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}
function demoLogo(): string {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="52" fill="#20211e"/><path d="M54 111 70 68h116l16 43M54 111c0 15 27 15 27 0 0 15 27 15 27 0 0 15 27 15 27 0 0 15 27 15 27 0" fill="none" stroke="#f7f6f1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M68 133v56h120v-56" fill="none" stroke="#f7f6f1" stroke-width="9" stroke-linecap="round"/><circle cx="128" cy="164" r="13" fill="#9eaa94"/></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function defaultStore(user: DemoUser): DemoStorefront {
  const seeded = user.id === "demo-seller";
  const business = user.negocio;
  const now = new Date().toISOString();
  const slug = seeded
    ? "atelier-mwana"
    : slugify(business?.slug || business?.nomeComercial || user.nome);
  return {
    id: "store-" + user.id,
    ownerId: user.id,
    slug: slug || "minha-vitrine",
    nomeComercial: seeded ? "Atelier Mwana" : business?.nomeComercial || "",
    categoria: seeded ? "Moda" : business?.categoria || CATEGORIES[0]!,
    descricaoCurta: seeded ? stores[0].description : business?.descricao || "",
    sobre: seeded
      ? "Criamos peças em pequenas séries, com atenção aos materiais, ao acabamento e à identidade de cada colecção."
      : "",
    logo: seeded ? demoLogo() : undefined,
    capa: seeded ? stores[0].cover : undefined,
    capaPosicao: 50,
    aparencia: {
      corDestaque: "salvia",
      estiloCapa: "larga",
      layoutProdutos: "grelha",
      fundo: "off-white",
      cantos: "suaves",
    },
    informacoes: {
      cidade: regions.find((item) => item.code === user.regiao)?.city || "Luanda",
      bairro: "",
      horario: emptyHours(),
      entregas: ["entrega-local", "levantamento"],
      pagamentosAceites:
        user.regiao === "AO"
          ? ["Multicaixa Express", "Transferência bancária", "Numerário"]
          : user.regiao === "PT"
            ? ["MB Way", "Transferência bancária", "Numerário"]
            : ["Pix", "Transferência bancária", "Dinheiro"],
      redes: {},
    },
    seccoes: [
      { id: "destaques", visivel: true },
      { id: "produtos", visivel: true },
      { id: "sobre", visivel: true },
      { id: "horario", visivel: true },
      { id: "contactos", visivel: true },
    ],
    mensagemBoasVindas: seeded ? "Bem-vindo ao Atelier Mwana." : "",
    estado: seeded ? "publicada" : "rascunho",
    publicadaEm: seeded ? now : undefined,
    atualizadaEm: now,
  };
}
function mergeStore(current: DemoStorefront, patch: Partial<DemoStorefront>): DemoStorefront {
  return {
    ...current,
    ...patch,
    aparencia: { ...current.aparencia, ...(patch.aparencia || {}) },
    informacoes: {
      ...current.informacoes,
      ...(patch.informacoes || {}),
      horario: { ...current.informacoes.horario, ...(patch.informacoes?.horario || {}) },
      redes: { ...current.informacoes.redes, ...(patch.informacoes?.redes || {}) },
    },
    seccoes: patch.seccoes || current.seccoes,
    atualizadaEm: new Date().toISOString(),
  };
}
async function currentUser(): Promise<DemoUser> {
  const user = await demoAuth.getSession();
  if (!user) throw new Error("A sessão terminou. Entre novamente para continuar.");
  if (user.tipo !== "vendedor") throw new Error("Esta área é exclusiva para contas de vendedor.");
  return user;
}
async function snapshotFor(user: DemoUser): Promise<StoreSnapshot> {
  const existing = readSnapshot(user.id);
  if (existing) return existing;
  const draft = defaultStore(user);
  const published = draft.estado === "publicada" ? { ...draft } : null;
  const snapshot = { draft, published };
  writeSnapshot(user.id, snapshot);
  return snapshot;
}
async function syncBusiness(store: DemoStorefront): Promise<void> {
  if (!store.ownerId) return;
  try {
    const user = await demoAuth.getSession();
    if (!user || user.id !== store.ownerId || user.tipo !== "vendedor") return;
    await demoAuth.updateProfile({
      negocio: {
        nomeComercial: store.nomeComercial,
        categoria: store.categoria,
        descricao: store.descricaoCurta,
        slug: store.slug,
        ...(user.negocio?.telefone ? { telefone: user.negocio.telefone } : {}),
      },
    });
  } catch {
    // A publicação local não deve falhar por uma falha de sincronização do perfil.
  }
}
function sampleStore(slug: string): DemoStorefront | null {
  const sample = stores.find((item) => item.slug === slug);
  if (!sample) return null;
  const user: DemoUser = {
    id: "sample-" + sample.id,
    tipo: "vendedor",
    nome: sample.name,
    email: "",
    regiao: "AO",
    criadoEm: new Date(0).toISOString(),
    onboardingConcluido: true,
    interesses: [],
    emailVerificado: true,
    negocio: {
      nomeComercial: sample.name,
      categoria: sample.category,
      descricao: sample.description,
      slug: sample.slug,
    },
  };
  const base = defaultStore(user);
  return {
    ...base,
    ownerId: "",
    nomeComercial: sample.name,
    categoria: sample.category,
    descricaoCurta: sample.description,
    sobre: sample.description,
    slug: sample.slug,
    capa: sample.cover,
    estado: "publicada",
    publicadaEm: new Date().toISOString(),
  };
}

export const demoStore = {
  async syncProfile(user: DemoUser): Promise<void> {
    await wait();
    if (user.tipo !== "vendedor") return;
    const existing = readSnapshot(user.id);
    if (!existing) return;
    const apply = (current: DemoStorefront): DemoStorefront => ({
      ...current,
      nomeComercial: user.negocio?.nomeComercial ?? current.nomeComercial,
      categoria: user.negocio?.categoria ?? current.categoria,
      descricaoCurta: user.negocio?.descricao ?? current.descricaoCurta,
      slug: user.negocio?.slug || current.slug,
      atualizadaEm: new Date().toISOString(),
    });
    // A alteração do perfil alimenta o rascunho; a versão pública só muda ao publicar.
    writeSnapshot(user.id, {
      draft: apply(existing.draft),
      published: existing.published,
    });
  },

  async getMyStore(): Promise<StoreSnapshot> {
    await wait();
    const user = await currentUser();
    return snapshotFor(user);
  },

  async saveDraft(patch: Partial<DemoStorefront>): Promise<StoreSnapshot> {
    await wait();
    const user = await currentUser();
    const current = await snapshotFor(user);
    const draft = mergeStore(current.draft, patch);
    if (!/^[a-z0-9-]{3,40}$/.test(draft.slug))
      throw new Error(
        "O link deve ter 3 a 40 caracteres, apenas letras minúsculas, números e hífenes.",
      );
    const next = { ...current, draft };
    writeSnapshot(user.id, next);
    await syncBusiness(draft);
    return next;
  },

  async publishStore(): Promise<StoreSnapshot> {
    await wait();
    const user = await currentUser();
    const current = await snapshotFor(user);
    const slugCheck = await this.checkSlugAvailability(current.draft.slug);
    if (!slugCheck.available)
      throw new Error("Este endereço já está em uso. Escolha outro link para a sua vitrine.");
    const missing = [
      !current.draft.nomeComercial.trim() ? "Nome comercial" : "",
      !current.draft.categoria.trim() ? "Categoria" : "",
      !current.draft.descricaoCurta.trim() ? "Descrição curta" : "",
    ].filter(Boolean);
    if (missing.length) throw new Error("Complete antes de publicar: " + missing.join(", ") + ".");
    const published = {
      ...current.draft,
      estado: "publicada" as const,
      publicadaEm: current.published?.publicadaEm || new Date().toISOString(),
      atualizadaEm: new Date().toISOString(),
    };
    const next = { draft: published, published };
    writeSnapshot(user.id, next);
    await syncBusiness(published);
    return next;
  },

  async unpublishStore(): Promise<StoreSnapshot> {
    await wait();
    const user = await currentUser();
    const current = await snapshotFor(user);
    const draft = {
      ...current.draft,
      estado: "rascunho" as const,
      atualizadaEm: new Date().toISOString(),
    };
    const next = { draft, published: null };
    writeSnapshot(user.id, next);
    return next;
  },

  async discardDraft(): Promise<StoreSnapshot> {
    await wait();
    const user = await currentUser();
    const current = await snapshotFor(user);
    const draft = current.published ? { ...current.published } : defaultStore(user);
    const next = { draft, published: current.published };
    writeSnapshot(user.id, next);
    return next;
  },

  async checkSlugAvailability(input: string): Promise<SlugCheck> {
    await wait();
    const user = await currentUser();
    const slug = slugify(input);
    // As seis vitrines de exemplo ficam reservadas; apenas o vendedor seed conserva atelier-mwana.
    const used = new Set(
      RESERVED.filter((item) => !(user.id === "demo-seller" && item === "atelier-mwana")),
    );
    const local = localStorageSafe();
    if (local) {
      for (let index = 0; index < local.length; index += 1) {
        const key = local.key(index);
        if (!key || !key.startsWith(PREFIX) || key === PREFIX + user.id) continue;
        try {
          const snapshot = JSON.parse(local.getItem(key) || "null") as StoreSnapshot | null;
          if (snapshot?.draft.slug) used.add(snapshot.draft.slug);
        } catch {
          // Ignora registos locais inválidos.
        }
      }
    }
    const available = slug.length >= 3 && slug.length <= 40 && !used.has(slug);
    const suggestions = available
      ? []
      : [slug + "-loja", slug + "-ao"].filter((value) => value.length <= 40 && !used.has(value));
    return { available, suggestions };
  },

  async getPublicStore(slug: string): Promise<DemoStorefront | null> {
    await wait();
    const local = localStorageSafe();
    if (local) {
      let hasLocalSnapshotForSlug = false;
      for (let index = 0; index < local.length; index += 1) {
        const key = local.key(index);
        if (!key || !key.startsWith(PREFIX)) continue;
        try {
          const snapshot = JSON.parse(local.getItem(key) || "null") as StoreSnapshot | null;
          if (!snapshot) continue;
          if (snapshot.published?.slug === slug) return snapshot.published;
          if (snapshot.draft.slug === slug) hasLocalSnapshotForSlug = true;
        } catch {
          // Ignora registos locais inválidos.
        }
      }
      // A conta demo seed pode alterar o slug; não exponha o URL antigo por fallback.
      try {
        const seed = local?.getItem(PREFIX + "demo-seller");
        if (seed && slug === "atelier-mwana") {
          const snapshot = JSON.parse(seed) as StoreSnapshot;
          return snapshot.published?.slug === slug ? snapshot.published : null;
        }
      } catch {
        // Um registo seed inválido não deve impedir a pesquisa dos exemplos públicos.
      }
      // Uma vitrine que existe localmente mas está em rascunho nunca cai no fallback público.
      if (hasLocalSnapshotForSlug) return RESERVED.includes(slug) ? sampleStore(slug) : null;
    }
    if (slug === "atelier-mwana") {
      const demoUser: DemoUser = {
        id: "demo-seller",
        tipo: "vendedor",
        nome: "Vendedor Demo",
        email: "vendedor@demo.app",
        regiao: "AO",
        criadoEm: new Date(0).toISOString(),
        onboardingConcluido: true,
        interesses: [],
        emailVerificado: true,
        negocio: {
          nomeComercial: "Atelier Mwana",
          categoria: "Moda",
          descricao: stores[0].description,
          slug: "atelier-mwana",
        },
      };
      return defaultStore(demoUser);
    }
    return sampleStore(slug);
  },
};

export const storeDays: Array<{ key: WeekDay; label: string }> = [
  { key: "segunda", label: "Segunda-feira" },
  { key: "terca", label: "Terça-feira" },
  { key: "quarta", label: "Quarta-feira" },
  { key: "quinta", label: "Quinta-feira" },
  { key: "sexta", label: "Sexta-feira" },
  { key: "sabado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
];
