import { stores } from "@/data/catalog";
import { demoAuth } from "@/lib/demo-auth";
import { demoStore } from "@/lib/demo-store";

export type ProductStatus = "rascunho" | "publicado" | "arquivado";
export type ProductVariant = { nome: string; valores: string[] };
export type DemoProduct = {
  id: string;
  storeId: string;
  nome: string;
  descricao: string;
  imagens: string[];
  preco: number;
  precoAntigo?: number;
  moeda: "AOA" | "EUR" | "BRL";
  categoriaLoja?: string;
  variantes: ProductVariant[];
  stock: "ilimitado" | number;
  destaque: boolean;
  estado: ProductStatus;
  ordem: number;
  criadoEm: string;
  atualizadoEm: string;
};
export type ProductFilters = {
  q?: string;
  estado?: ProductStatus | "todos" | "esgotados";
  categoria?: string;
  sort?: "recentes" | "nome" | "preco" | "ordem";
};
const PREFIX = "demo:products:";
const CATEGORY_PREFIX = "demo:product-categories:";
const LIMIT = 30;
const wait = () => new Promise<void>((resolve) => window.setTimeout(resolve, 400 + Math.floor(Math.random() * 401)));

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage; } catch { return null; }
}
function read<T>(key: string, fallback: T): T {
  try { const raw = safeStorage()?.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown): void {
  try { safeStorage()?.setItem(key, JSON.stringify(value)); }
  catch { throw new Error("O armazenamento deste navegador está cheio. Remova algumas imagens ou escolha ficheiros mais leves."); }
}
async function context() {
  const user = await demoAuth.getSession();
  if (!user || user.tipo !== "vendedor") throw new Error("Entre com uma conta de vendedor para gerir produtos.");
  const store = await demoStore.getMyStore();
  return { user, store: store.draft };
}
function seedProducts(storeId: string, region: "AO" | "PT" | "BR"): DemoProduct[] {
  const sample = stores[0].products;
  const currency = region === "AO" ? "AOA" : region === "BR" ? "BRL" : "EUR";
  const now = new Date().toISOString();
  return sample.map((p, index) => ({
    id: "seed-" + p.id, storeId, nome: p.name,
    descricao: "Peça seleccionada do Atelier Mwana, apresentada em pequenas séries.",
    imagens: [p.image], preco: p.price,
    moeda: currency, categoriaLoja: index === 0 ? "Novidades" : "Acessórios",
    variantes: index === 0 ? [{ nome: "Tamanho", valores: ["S", "M", "L"] }] : [],
    stock: index === 2 ? 3 : "ilimitado", destaque: index === 0,
    estado: "publicado", ordem: index, criadoEm: now, atualizadoEm: now,
  }));
}
async function loadAll() {
  const { user, store } = await context();
  const key = PREFIX + user.id;
  const products = read<DemoProduct[] | null>(key, null) ?? seedProducts(store.id, user.regiao);
  if (!read<DemoProduct[] | null>(key, null)) write(key, products);
  const categories = read<string[]>(CATEGORY_PREFIX + user.id, ["Novidades", "Acessórios"]);
  return { user, store, products, categories, key };
}
function stockState(stock: DemoProduct["stock"]) {
  if (stock === "ilimitado") return "Em stock";
  if (stock <= 0) return "Esgotado";
  if (stock <= 3) return "Poucas unidades";
  return "Em stock";
}
export const demoProducts = {
  async listMyProducts(filters: ProductFilters = {}): Promise<DemoProduct[]> {
    await wait();
    const { products } = await loadAll();
    let result = [...products];
    const q = filters.q?.trim().toLocaleLowerCase("pt");
    if (q) result = result.filter((p) => p.nome.toLocaleLowerCase("pt").includes(q));
    if (filters.estado === "esgotados") result = result.filter((p) => stockState(p.stock) === "Esgotado");
    else if (filters.estado && filters.estado !== "todos") result = result.filter((p) => p.estado === filters.estado);
    if (filters.categoria) result = result.filter((p) => p.categoriaLoja === filters.categoria);
    if (filters.sort === "nome") result.sort((a,b) => a.nome.localeCompare(b.nome, "pt"));
    else if (filters.sort === "preco") result.sort((a,b) => a.preco-b.preco);
    else if (filters.sort === "ordem") result.sort((a,b) => a.ordem-b.ordem);
    else result.sort((a,b) => b.criadoEm.localeCompare(a.criadoEm));
    return result;
  },
  async getProduct(id: string): Promise<DemoProduct | null> {
    await wait(); const { products } = await loadAll(); return products.find((p) => p.id === id) ?? null;
  },
  async createProduct(data: Omit<DemoProduct, "id" | "storeId" | "criadoEm" | "atualizadoEm" | "ordem">): Promise<DemoProduct> {
    await wait(); const { user, store, products, key } = await loadAll();
    if (products.length >= LIMIT) throw new Error("Atingiu o limite do plano Essencial. Consulte os planos para conhecer mais opções.");
    const now = new Date().toISOString();
    const product: DemoProduct = { ...data, id: crypto.randomUUID(), storeId: store.id, ordem: products.length, criadoEm: now, atualizadoEm: now };
    write(key, [...products, product]); return product;
  },
  async updateProduct(id: string, patch: Partial<DemoProduct>): Promise<DemoProduct> {
    await wait(); const { products, key } = await loadAll();
    const current = products.find((p) => p.id === id); if (!current) throw new Error("Produto não encontrado.");
    const next = { ...current, ...patch, id: current.id, storeId: current.storeId, atualizadoEm: new Date().toISOString() };
    write(key, products.map((p) => p.id === id ? next : p)); return next;
  },
  async duplicateProduct(id: string): Promise<DemoProduct> {
    await wait(); const { products, key } = await loadAll();
    if (products.length >= LIMIT) throw new Error("Atingiu o limite do plano Essencial.");
    const source = products.find((p) => p.id === id); if (!source) throw new Error("Produto não encontrado.");
    const now = new Date().toISOString();
    const copy = { ...source, id: crypto.randomUUID(), nome: source.nome + " (cópia)", estado: "rascunho" as const, destaque: false, ordem: products.length, criadoEm: now, atualizadoEm: now };
    write(key, [...products, copy]); return copy;
  },
  async deleteProducts(ids: string[]): Promise<void> {
    await wait(); const { products, key } = await loadAll(); const set = new Set(ids); write(key, products.filter((p) => !set.has(p.id)));
  },
  async setProductsStatus(ids: string[], estado: ProductStatus): Promise<void> {
    await wait(); const { products, key } = await loadAll(); const set = new Set(ids); write(key, products.map((p) => set.has(p.id) ? { ...p, estado, atualizadoEm: new Date().toISOString() } : p));
  },
  async reorderProducts(ids: string[]): Promise<void> {
    await wait(); const { products, key } = await loadAll(); const order = new Map(ids.map((id, i) => [id, i])); write(key, products.map((p) => ({ ...p, ordem: order.get(p.id) ?? p.ordem })).sort((a,b) => a.ordem-b.ordem));
  },
  async listCategories(): Promise<string[]> { await wait(); const { categories } = await loadAll(); return categories; },
  async saveCategories(lista: string[]): Promise<void> {
    await wait(); const { user } = await context(); const clean = [...new Set(lista.map((x) => x.trim()).filter(Boolean))];
    if (clean.length > 12) throw new Error("Pode criar até 12 categorias.");
    const current = read<DemoProduct[]>(PREFIX + user.id, []);
    write(PREFIX + user.id, current.map((product) => {
      if (product.categoriaLoja && !clean.includes(product.categoriaLoja)) {
        const { categoriaLoja: _removed, ...rest } = product;
        return rest;
      }
      return product;
    }));
    write(CATEGORY_PREFIX + user.id, clean);
  },
  async renameCategory(oldName: string, newName: string): Promise<void> {
    await wait();
    const { user } = await context();
    const nextName = newName.trim();
    if (!nextName) throw new Error("Introduza um nome para a categoria.");
    const categories = read<string[]>(CATEGORY_PREFIX + user.id, ["Novidades", "Acessórios"]);
    if (categories.some((item) => item.toLocaleLowerCase("pt") === nextName.toLocaleLowerCase("pt") && item !== oldName)) {
      throw new Error("Já existe uma categoria com esse nome.");
    }
    const products = read<DemoProduct[]>(PREFIX + user.id, []);
    write(PREFIX + user.id, products.map((product) => product.categoriaLoja === oldName ? { ...product, categoriaLoja: nextName } : product));
    write(CATEGORY_PREFIX + user.id, categories.map((item) => item === oldName ? nextName : item));
  },
  async listPublicProducts(storeId: string): Promise<DemoProduct[]> {
    await wait();
    const ownerId = storeId.startsWith("store-") ? storeId.slice("store-".length) : "";
    const saved = ownerId ? read<DemoProduct[] | null>(PREFIX + ownerId, null) : null;
    if (saved) return saved.filter((p) => p.estado === "publicado").sort((a,b) => a.ordem-b.ordem);
    if (storeId === "store-demo-seller") return seedProducts(storeId, "AO");
    return [];
  },
  getStockState: stockState,
  limit: LIMIT,
};
