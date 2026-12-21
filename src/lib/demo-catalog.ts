import { stores as sampleStores, type Store, type Product } from "@/data/catalog";
import { type DemoStorefront } from "@/lib/demo-store";
import { demoProducts, type DemoProduct } from "@/lib/demo-products";

export type CatalogStore = {
  id: string; slug: string; name: string; category: string; city: string; country: string;
  description: string; cover: string; logo?: string; initials: string; tone: string;
  deliveries: string[]; payments?: string[]; todayHours?: string; isOpen: boolean; createdAt: string; products: CatalogProduct[];
  source: "sample" | "seller";
};
export type CatalogProduct = {
  id: string; storeId: string; storeSlug: string; storeName: string; name: string;
  description: string; image: string; images: string[]; price: number; oldPrice?: number;
  currency: "AOA" | "EUR" | "BRL"; category: string; stock: "ilimitado" | number;
  variants: { name: string; values: string[] }[]; discount: boolean; createdAt: string;
  deliveries: string[]; source: "sample" | "seller";
};
const pictures = sampleStores.flatMap((s) => s.products.map((p) => p.image));
const extraStores = [
  ["Casa N'Gola","Casa e decoração","Luanda","Angola","Peças de decoração com materiais naturais."],
  ["Linha Serena","Moda","Lisboa","Portugal","Básicos contemporâneos e peças versáteis."],
  ["Raiz & Aroma","Alimentação","Huambo","Angola","Sabores locais e pequenos lotes artesanais."],
  ["Pétala Botânica","Beleza","Porto","Portugal","Cuidados simples inspirados na natureza."],
  ["Oficina do Lar","Casa e decoração","Curitiba","Brasil","Objectos funcionais para espaços acolhedores."],
  ["Órbita Digital","Tecnologia","Benguela","Angola","Acessórios úteis para o quotidiano."],
  ["Fio de Sol","Acessórios","Namibe","Angola","Peças e detalhes feitos em pequenas séries."],
  ["Verde Vivo","Beleza","Rio de Janeiro","Brasil","Rotinas de cuidado e bem-estar."],
  ["Mesa da Vila","Alimentação","Coimbra","Portugal","Produtos de despensa e sabores regionais."],
  ["Traço Urbano","Moda","São Paulo","Brasil","Roupa casual para todos os dias."],
  ["Ponto & Linha","Acessórios","Lubango","Angola","Bolsas e acessórios de produção cuidada."],
  ["Forma Essencial","Tecnologia","Braga","Portugal","Tecnologia prática para casa e trabalho."],
] as const;
const extra = extraStores.map((row, index): CatalogStore => {
  const slug = row[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const currency = row[3] === "Angola" ? "AOA" : row[3] === "Brasil" ? "BRL" : "EUR";
  const products = Array.from({length: 6 + (index % 3)}, (_, i): CatalogProduct => {
    const image = pictures[(index * 3 + i) % pictures.length]!;
    const price = 8 + ((index * 17 + i * 11) % 125);
    return { id: "extra-" + slug + "-" + (i+1), storeId: "extra-" + slug, storeSlug: slug, storeName: row[0],
      name: ["Peça essencial","Edição natural","Selecção da casa","Modelo clássico","Novidade artesanal","Escolha diária","Série limitada","Detalhe especial"][i]!,
      description: row[4], image, images:[image], price, ...(i===1 ? {oldPrice:Math.round(price*1.25)} : {}),
      currency, category: row[1], stock: i===5 ? 0 : "ilimitado", variants: [], discount:i===1,
      createdAt:new Date(Date.now() - (index*7+i)*86400000).toISOString(), deliveries:["Entrega local","Levantamento","Envio nacional"], source:"sample" };
  });
  return {id:"extra-"+slug,slug,name:row[0],category:row[1],city:row[2],country:row[3],description:row[4],
    cover:pictures[(index*2)%pictures.length]!,initials:row[0].split(/\s+/).map(x=>x[0]).slice(0,2).join(""),
    tone:"bg-sage-soft text-sage-deep",deliveries:["Entrega local","Levantamento","Envio nacional"],
    isOpen:index%4!==0,createdAt:new Date(Date.now()-index*86400000).toISOString(),products,source:"sample"};
});
function sampleCatalog(): CatalogStore[] {
  return sampleStores.map((store: Store): CatalogStore => ({
    id:"store-sample-"+store.id,slug:store.slug,name:store.name,category:store.category,city:store.location,
    country:["Angola","Portugal","Brasil","Angola","Portugal","Brasil"][sampleStores.indexOf(store)]!,
    description:store.description,cover:store.cover,initials:store.initials,tone:store.tone,
    deliveries:["Entrega local","Levantamento","Envio nacional"],payments:["Consultar com a loja"],todayHours:"Horário de demonstração",isOpen:true,
    createdAt:new Date(Date.now()-sampleStores.indexOf(store)*86400000).toISOString(),
    products:store.products.map((p:Product):CatalogProduct=>({id:"sample-"+p.id,storeId:store.id,storeSlug:store.slug,
      storeName:store.name,name:p.name,description:store.description,image:p.image,images:[p.image],price:p.price,
      currency:["AOA","EUR","BRL","AOA","EUR","BRL"][sampleStores.indexOf(store)] as CatalogProduct["currency"],
      category:store.category,stock:"ilimitado",variants:[],discount:false,
      createdAt:new Date(Date.now()-sampleStores.indexOf(store)*86400000).toISOString(),
      deliveries:["Entrega local","Levantamento","Envio nacional"],source:"sample"})),
    source:"sample",
  }));
}
function fromSeller(store: DemoStorefront, products: DemoProduct[], country: string): CatalogStore {
  return {id:store.id,slug:store.slug,name:store.nomeComercial,category:store.categoria,city:store.informacoes.cidade,
    country,description:store.descricaoCurta,cover:store.capa || products[0]?.imagens[0] || "",payments:store.informacoes.pagamentosAceites,todayHours:(()=>{const keys=["domingo","segunda","terca","quarta","quinta","sexta","sabado"];const today=store.informacoes.horario[keys[new Date().getDay()] as keyof typeof store.informacoes.horario];return today?.aberto?today.abertura+" — "+today.fecho:"Fechado hoje"})(),
    ...(store.logo?{logo:store.logo}:{}),initials:store.nomeComercial.slice(0,2).toUpperCase(),tone:"bg-sage-soft text-sage-deep",
    deliveries:store.informacoes.entregas.map(d=>d==="entrega-local"?"Entrega local":d==="levantamento"?"Levantamento":"Envio nacional"),isOpen:(()=>{const keys=["domingo","segunda","terca","quarta","quinta","sexta","sabado"];const today=store.informacoes.horario[keys[new Date().getDay()] as keyof typeof store.informacoes.horario];const now=new Date().toTimeString().slice(0,5);return Boolean(today?.aberto&&now>=today.abertura&&now<=today.fecho)})(),
    createdAt:store.publicadaEm || store.atualizadaEm,
    products:products.map(p=>({id:p.id,storeId:store.id,storeSlug:store.slug,storeName:store.nomeComercial,name:p.nome,
      description:p.descricao,image:p.imagens[0] || "",images:p.imagens,price:p.preco,...(p.precoAntigo!==undefined?{oldPrice:p.precoAntigo}:{}),
      currency:p.moeda,category:p.categoriaLoja || store.categoria,stock:p.stock,variants:p.variantes.map((variant)=>({name:variant.nome,values:variant.valores})),
      discount:Boolean(p.precoAntigo && p.precoAntigo>p.preco),createdAt:p.criadoEm,
      deliveries:store.informacoes.entregas.map(d=>d==="entrega-local"?"Entrega local":d==="levantamento"?"Levantamento":"Envio nacional"),source:"seller"})),source:"seller"};
}
export type CatalogFilters = {
  category?: string | undefined;
  country?: string | undefined;
  city?: string | undefined;
  delivery?: string | undefined;
  openNow?: boolean | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  discount?: boolean | undefined;
  inStock?: boolean | undefined;
  sort?: string | undefined;
};
async function allStores(): Promise<CatalogStore[]> {
  const list = [...sampleCatalog(), ...extra];
  if (typeof window === "undefined") return list;
  const snapshots: { draft: DemoStorefront; published: DemoStorefront | null }[] = [];
  let users: { id: string; regiao: string }[] = [];
  try {
    users = JSON.parse(localStorage.getItem("demo:users") || "[]");
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("demo:store:")) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.published?.estado === "publicada") snapshots.push(parsed);
        }
      }
    }
  } catch { /* Ignore unavailable or invalid browser storage. */ }
  for (const snapshot of snapshots) {
    const published = snapshot.published!;
    const products = await demoProducts.listPublicProducts(published.id).catch(() => []);
    const region = users.find((user) => user.id === published.ownerId)?.regiao;
    const country = region === "PT" ? "Portugal" : region === "BR" ? "Brasil" : "Angola";
    list.push(fromSeller(published, products, country));
  }
  return list;
}
export const demoCatalog = {
  async searchStores(q="",filters:CatalogFilters={}):Promise<CatalogStore[]> {
    await new Promise(r=>setTimeout(r,450));
    let list=await allStores(); const term=q.trim().toLocaleLowerCase("pt");
    if(term)list=list.filter(s=>(s.name+" "+s.category+" "+s.city+" "+s.country+" "+s.description).toLocaleLowerCase("pt").includes(term));
    if(filters.category)list=list.filter(s=>s.category.toLocaleLowerCase("pt")===filters.category!.toLocaleLowerCase("pt"));
    if(filters.country)list=list.filter(s=>s.country===filters.country);
    if(filters.city)list=list.filter(s=>s.city.toLocaleLowerCase("pt").includes(filters.city!.toLocaleLowerCase("pt")));
    if(filters.delivery)list=list.filter(s=>s.deliveries.some(d=>d.toLocaleLowerCase("pt").includes(filters.delivery!.toLocaleLowerCase("pt"))));
    if(filters.openNow)list=list.filter(s=>s.isOpen);
    if(filters.sort==="recentes")list.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    return list;
  },
  async searchProducts(q="",filters:CatalogFilters={}):Promise<CatalogProduct[]> {
    const stores=await allStores(); let list=stores.flatMap(s=>s.products); const term=q.trim().toLocaleLowerCase("pt");
    if(term)list=list.filter(p=>(p.name+" "+p.storeName+" "+p.category+" "+p.description).toLocaleLowerCase("pt").includes(term));
    if(filters.category)list=list.filter(p=>p.category.toLocaleLowerCase("pt")===filters.category!.toLocaleLowerCase("pt"));
    if(filters.minPrice!==undefined)list=list.filter(p=>p.price>=filters.minPrice!);
    if(filters.maxPrice!==undefined)list=list.filter(p=>p.price<=filters.maxPrice!);
    if(filters.discount)list=list.filter(p=>p.discount);
    if(filters.inStock)list=list.filter(p=>p.stock==="ilimitado" || p.stock>0);
    if(filters.delivery)list=list.filter(p=>p.deliveries.some(d=>d.toLocaleLowerCase("pt").includes(filters.delivery!.toLocaleLowerCase("pt"))));
    if(filters.sort==="preco-asc")list.sort((a,b)=>a.price-b.price);
    else if(filters.sort==="preco-desc")list.sort((a,b)=>b.price-a.price);
    else if(filters.sort==="recentes")list.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    return list;
  },
  async getProductPage(slug:string,productId:string):Promise<{store:CatalogStore;product:CatalogProduct}|null>{
    const stores=await allStores();const store=stores.find(s=>s.slug===slug);if(!store)return null;
    const normalizedId = productId.startsWith("seed-") ? "sample-" + productId.slice(5) : productId;
    const product=store.products.find(p=>p.id===normalizedId || p.id===productId || p.id==="sample-"+productId);return product?{store,product}:null;
  },
  async getRelatedProducts(id:string):Promise<CatalogProduct[]>{const stores=await allStores();const all=stores.flatMap(s=>s.products);const current=all.find(p=>p.id===id);return all.filter(p=>p.id!==id&&p.storeId===current?.storeId).slice(0,8);},
  async listCategories():Promise<string[]>{return ["Moda","Tecnologia","Beleza","Alimentação","Acessórios","Casa e decoração"];},
  async listStores():Promise<CatalogStore[]>{return allStores();},
};
