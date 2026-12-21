import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Copy, Package, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { demoProducts, type DemoProduct, type ProductStatus } from "@/lib/demo-products";
import { demoAuth } from "@/lib/demo-auth";
import { PainelLayout } from "@/components/painel/PainelLayout";
import { demoStore } from "@/lib/demo-store";

type Mode = "list" | "form" | "categories";
const statusLabel: Record<ProductStatus, string> = { publicado: "Publicado", rascunho: "Rascunho", arquivado: "Arquivado" };
function money(value: number, currency: string) {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency }).format(value);
}
async function compressImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha um ficheiro de imagem.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Não foi possível processar a imagem.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}
function ProductManagerContent({ mode = "list", productId }: { mode?: Mode; productId?: string }) {
  const [items, setItems] = useState<DemoProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("todos");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("recentes");
  const [selected, setSelected] = useState<string[]>([]);
  const [product, setProduct] = useState<DemoProduct | null>(null);
  const [name, setName] = useState(""); const [description, setDescription] = useState("");
  const [price, setPrice] = useState(""); const [oldPrice, setOldPrice] = useState("");
  const [stock, setStock] = useState("ilimitado"); const [featured, setFeatured] = useState(false);
  const [state, setState] = useState<ProductStatus>("rascunho"); const [images, setImages] = useState<string[]>([]);
  const [cat, setCat] = useState(""); const [variantName, setVariantName] = useState(""); const [variantValues, setVariantValues] = useState("");
  const [variant2Name, setVariant2Name] = useState(""); const [variant2Values, setVariant2Values] = useState("");
  const [currency, setCurrency] = useState("AOA"); const [busy, setBusy] = useState(false); const [storeSlug, setStoreSlug] = useState("atelier-mwana");
  const refresh = async () => {
    setLoading(true);
    try {
      const [list, cats, user, storeSnapshot] = await Promise.all([demoProducts.listMyProducts(), demoProducts.listCategories(), demoAuth.getSession(), demoStore.getMyStore()]);
      setItems(list); setCategories(cats); setStoreSlug(storeSnapshot.draft.slug); if (user) setCurrency(user.regiao === "PT" ? "EUR" : user.regiao === "BR" ? "BRL" : "AOA");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível carregar os produtos."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void refresh(); }, []);
  useEffect(() => {
    if (mode !== "form" || !productId) return;
    void demoProducts.getProduct(productId).then((p) => {
      if (!p) { toast.error("Produto não encontrado."); return; }
      setProduct(p); setName(p.nome); setDescription(p.descricao); setPrice(String(p.preco)); setOldPrice(p.precoAntigo ? String(p.precoAntigo) : "");
      setStock(String(p.stock)); setFeatured(p.destaque); setState(p.estado); setImages(p.imagens); setCat(p.categoriaLoja || "");
      setVariantName(p.variantes[0]?.nome || ""); setVariantValues(p.variantes[0]?.valores.join(", ") || "");
      setVariant2Name(p.variantes[1]?.nome || ""); setVariant2Values(p.variantes[1]?.valores.join(", ") || "");
      setCurrency(p.moeda);
    }).catch((e) => toast.error(e instanceof Error ? e.message : "Erro ao abrir produto."));
  }, [mode, productId]);
  const filtered = useMemo(() => items.filter((p) => {
    const matches = p.nome.toLocaleLowerCase("pt").includes(query.toLocaleLowerCase("pt"));
    const status = filter === "todos" || (filter === "esgotados" ? demoProducts.getStockState(p.stock) === "Esgotado" : p.estado === filter);
    return matches && status && (!category || p.categoriaLoja === category);
  }).sort((a,b) => sort === "nome" ? a.nome.localeCompare(b.nome,"pt") : sort === "preco" ? a.preco-b.preco : sort === "ordem" ? a.ordem-b.ordem : b.criadoEm.localeCompare(a.criadoEm)), [items, query, filter, category, sort]);
  const run = async (action: () => Promise<unknown>, message: string) => {
    try { setBusy(true); await action(); toast.success(message); await refresh(); }
    catch (e) { const detail = e instanceof Error ? e.message : "Não foi possível concluir a operação."; if (detail.includes("limite do plano")) toast.error(detail, { action: { label: "Ver planos", onClick: () => window.location.assign("/planos") } }); else toast.error(detail); }
    finally { setBusy(false); }
  };
  const addImages = async (files: FileList | null) => {
    if (!files) return;
    try {
      const remaining = 6 - images.length; if (remaining <= 0) throw new Error("Pode adicionar até 6 imagens.");
      const converted = await Promise.all(Array.from(files).slice(0, remaining).map(compressImage));
      setImages((current) => [...current, ...converted].slice(0,6));
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível carregar a imagem."); }
  };
  const save = async (publish: boolean) => {
    if (!name.trim()) { toast.error("Introduza o nome do produto."); return; }
    if (!price || Number(price) <= 0) { toast.error("Introduza um preço válido."); return; }
    if (oldPrice && Number(oldPrice) <= Number(price)) { toast.error("O preço antigo deve ser superior ao preço actual."); return; }
    if (!images.length) { toast.error("Adicione pelo menos uma imagem."); return; }
    const data = { nome: name.trim(), descricao: description.trim(), imagens: images, preco: Number(price), ...(oldPrice ? { precoAntigo: Number(oldPrice) } : {}), moeda: currency as DemoProduct["moeda"], ...(cat ? { categoriaLoja: cat } : {}), variantes: [variantName, variant2Name].map((nome, index) => ({ nome: nome.trim(), valores: (index === 0 ? variantValues : variant2Values).split(",").map((v) => v.trim()).filter(Boolean) })).filter((variant) => variant.nome && variant.valores.length), stock: stock === "ilimitado" ? "ilimitado" as const : Math.max(0, Number(stock)), destaque: featured, estado: publish ? "publicado" as const : state };
    await run(async () => { if (product) await demoProducts.updateProduct(product.id, data); else await demoProducts.createProduct(data); }, publish ? "Produto publicado." : "Rascunho guardado.");
    if (!product && publish) window.location.assign("/painel/produtos");
  };
  if (mode === "categories") return <section className="space-y-5">
    <div><p className="text-xs font-semibold uppercase tracking-wider text-sage-deep">Organização</p><h1 className="mt-2 font-display text-3xl font-bold">Categorias da loja</h1><p className="mt-2 text-sm text-muted-foreground">Crie até 12 categorias para organizar os seus produtos.</p></div>
    <div className="rounded-3xl border border-border bg-card p-5 space-y-3">
      {categories.map((item) => <div key={item} className="flex items-center gap-2"><span className="flex-1 rounded-xl bg-secondary px-4 py-3 text-sm">{item}</span><Button variant="ghost" size="sm" onClick={() => { const renamed = window.prompt("Novo nome da categoria", item); if (renamed?.trim() && renamed.trim() !== item) void run(async () => { const next=categories.map((x)=>x===item?renamed.trim():x); await demoProducts.renameCategory(item, renamed.trim()); setCategories(next); }, "Categoria actualizada."); }}>Renomear</Button><Button variant="ghost" size="icon" aria-label={"Eliminar "+item} onClick={() => void run(async () => { const next=categories.filter((x)=>x!==item); await demoProducts.saveCategories(next); setCategories(next); }, "Categoria removida.")}><Trash2 /></Button></div>)}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const value=cat.trim(); if (!value) return; void run(async()=>{ const next=[...categories,value]; await demoProducts.saveCategories(next); setCategories(next); setCat(""); }, "Categoria adicionada."); }}>
        <input value={cat} onChange={(e)=>setCat(e.target.value)} placeholder="Nova categoria" className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm" />
        <Button type="submit" disabled={!cat.trim() || categories.length>=12}><Plus /> Adicionar</Button>
      </form>
    </div>
    <Button variant="outline" onClick={()=>window.location.assign("/painel/produtos")}>Voltar aos produtos</Button>
  </section>;
  if (mode === "form") return <section className="space-y-5 pb-24">
    <div><p className="text-xs font-semibold uppercase tracking-wider text-sage-deep">Catálogo da loja</p><h1 className="mt-2 font-display text-3xl font-bold">{product ? "Editar produto" : "Adicionar produto"}</h1><p className="mt-2 text-sm text-muted-foreground">Preencha os detalhes que os compradores vão ver na sua vitrine.</p></div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,.8fr)]">
      <div className="space-y-4">
        <section className="rounded-3xl border border-border bg-card p-5"><h2 className="font-semibold">Imagens</h2><p className="mt-1 text-xs text-muted-foreground">Até 6 imagens. A primeira será a capa do produto.</p><div className="mt-4 grid grid-cols-3 gap-2">{images.map((src,i)=><div key={src} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary"><img src={src} alt={"Imagem "+(i+1)+" do produto"} className="size-full object-cover"/>{i===0&&<span className="absolute left-2 top-2 rounded-full bg-card px-2 py-1 text-[10px] font-semibold">Capa</span>}{i>0&&<button type="button" aria-label="Mover imagem para a esquerda" onClick={()=>setImages((current)=>{const next=[...current];[next[i-1],next[i]]=[next[i]!,next[i-1]!];return next;})} className="absolute bottom-2 left-2 rounded-full bg-card p-1.5"><ArrowLeft className="size-3.5"/></button>}{i<images.length-1&&<button type="button" aria-label="Mover imagem para a direita" onClick={()=>setImages((current)=>{const next=[...current];[next[i+1],next[i]]=[next[i]!,next[i+1]!];return next;})} className="absolute bottom-2 right-2 rounded-full bg-card p-1.5"><ArrowRight className="size-3.5"/></button>}<button type="button" aria-label="Remover imagem" onClick={()=>setImages(images.filter((_,n)=>n!==i))} className="absolute right-2 top-2 rounded-full bg-card p-1.5"><Trash2 className="size-3.5"/></button></div>)}</div><label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold">Adicionar imagens<input type="file" accept="image/*" multiple className="sr-only" onChange={(e)=>void addImages(e.target.files)}/></label></section>
        <section className="rounded-3xl border border-border bg-card p-5 space-y-4"><h2 className="font-semibold">Informação</h2><label className="block text-sm font-medium">Nome do produto<input maxLength={80} value={name} onChange={(e)=>setName(e.target.value)} placeholder="Ex.: Vestido de linho" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label><p className="text-right text-xs text-muted-foreground">{name.length}/80</p><label className="block text-sm font-medium">Descrição<textarea maxLength={1000} value={description} onChange={(e)=>setDescription(e.target.value)} rows={4} placeholder="Descreva o produto…" className="mt-2 w-full rounded-xl border border-border bg-background p-3"/></label><p className="text-right text-xs text-muted-foreground">{description.length}/1000</p><label className="block text-sm font-medium">Categoria<select value={cat} onChange={(e)=>setCat(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"><option value="">Sem categoria</option>{categories.map((c)=><option key={c}>{c}</option>)}</select></label><Button variant="outline" size="sm" onClick={()=>window.location.assign("/painel/produtos/categorias")}>Gerir categorias</Button></section>
        <section className="rounded-3xl border border-border bg-card p-5 space-y-4"><h2 className="font-semibold">Preço e stock</h2><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-medium">Preço ({currency})<input type="number" min="0.01" step="0.01" value={price} onChange={(e)=>setPrice(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label><label className="text-sm font-medium">Preço antigo<input type="number" min="0" step="0.01" value={oldPrice} onChange={(e)=>setOldPrice(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label></div>{oldPrice && Number(oldPrice)>Number(price) && <p className="text-xs text-sage-deep">Desconto de {Math.round((1-Number(price)/Number(oldPrice))*100)}%</p>}<div className="flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="radio" checked={stock==="ilimitado"} onChange={()=>setStock("ilimitado")}/> Stock ilimitado</label><label className="flex items-center gap-2"><input type="radio" checked={stock!=="ilimitado"} onChange={()=>setStock("0")}/> Controlar stock</label></div>{stock!=="ilimitado"&&<label className="block text-sm font-medium">Unidades disponíveis<input type="number" min="0" value={stock} onChange={(e)=>setStock(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/>{Number(stock)<=3&&<span className="mt-1 block text-xs text-sage-deep">Poucas unidades disponíveis.</span>}</label>}</section>
        <section className="rounded-3xl border border-border bg-card p-5 space-y-3"><h2 className="font-semibold">Variantes (opcional)</h2><label className="block text-sm">Nome da opção<input value={variantName} onChange={(e)=>setVariantName(e.target.value)} placeholder="Ex.: Tamanho" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label><label className="block text-sm">Valores separados por vírgulas<input value={variantValues} onChange={(e)=>setVariantValues(e.target.value)} placeholder="S, M, L" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label><div className="border-t border-border pt-3"><label className="block text-sm">Segunda opção (opcional)<input value={variant2Name} onChange={(e)=>setVariant2Name(e.target.value)} placeholder="Ex.: Cor" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label><label className="mt-3 block text-sm">Valores separados por vírgulas<input value={variant2Values} onChange={(e)=>setVariant2Values(e.target.value)} placeholder="Preto, Branco" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"/></label></div></section>
        <section className="rounded-3xl border border-border bg-card p-5 space-y-3"><h2 className="font-semibold">Visibilidade</h2><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={featured} onChange={(e)=>setFeatured(e.target.checked)}/> Mostrar em Destaques</label><label className="block text-sm">Estado<select value={state} onChange={(e)=>setState(e.target.value as ProductStatus)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"><option value="rascunho">Rascunho</option><option value="publicado">Publicado</option><option value="arquivado">Arquivado</option></select></label></section>
      </div>
      <aside className="h-fit rounded-3xl border border-border bg-card p-5 xl:sticky xl:top-24"><p className="text-xs font-semibold uppercase tracking-wider text-sage-deep">Pré-visualização</p><div className="mt-4 overflow-hidden rounded-2xl border border-border"><div className="aspect-[4/5] bg-secondary">{images[0]?<img src={images[0]} alt="" className="size-full object-cover"/>:<div className="flex size-full items-center justify-center text-muted-foreground"><Package className="size-10"/></div>}</div><div className="p-4"><h3 className="font-semibold">{name||"Nome do produto"}</h3><p className="mt-2 font-semibold">{price?money(Number(price),currency):"Preço"}</p><p className="mt-2 text-xs text-muted-foreground">{description||"A descrição do produto aparece aqui."}</p></div></div></aside>
    </div>
    <div className="glass fixed inset-x-3 bottom-3 z-30 flex flex-wrap justify-end gap-2 rounded-2xl p-3 shadow-float sm:inset-x-auto sm:right-8"><Button variant="ghost" onClick={()=>window.location.assign("/painel/produtos")}>Cancelar</Button><Button variant="outline" disabled={busy} onClick={()=>void save(false)}>Guardar rascunho</Button><Button disabled={busy} onClick={()=>void save(true)}>{busy?"A guardar…":"Publicar produto"}</Button></div>
  </section>;
  return <section className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-sage-deep">Catálogo da loja</p><h1 className="mt-2 font-display text-3xl font-bold">Produtos</h1><p className="mt-2 text-sm text-muted-foreground">{items.length} de {demoProducts.limit} produtos</p><div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-sage" style={{width:Math.min(100,items.length/demoProducts.limit*100)+"%"}}/></div></div><Button onClick={()=>window.location.assign("/painel/produtos/novo")}><Plus/> Adicionar produto</Button></div>
    <div className="rounded-3xl border border-border bg-card p-4 space-y-3"><div className="relative"><Search className="absolute left-3 top-3 size-4 text-muted-foreground"/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Pesquisar produtos" className="h-10 w-full rounded-full border border-border bg-background pl-10 pr-4 text-sm"/></div><div className="flex flex-wrap gap-2">{["todos","publicado","rascunho","arquivado","esgotados"].map((f)=><button key={f} onClick={()=>setFilter(f)} className={"rounded-full px-3 py-2 text-xs font-semibold "+(filter===f?"bg-primary text-primary-foreground":"bg-secondary text-muted-foreground")}>{f==="todos"?"Todos":f==="esgotados"?"Esgotados":statusLabel[f as ProductStatus]}</button>)}</div><div className="grid gap-2 sm:grid-cols-2"><select value={category} onChange={(e)=>setCategory(e.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm"><option value="">Todas as categorias</option>{categories.map((c)=><option key={c}>{c}</option>)}</select><select value={sort} onChange={(e)=>setSort(e.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm"><option value="recentes">Mais recentes</option><option value="nome">Nome</option><option value="preco">Preço</option><option value="ordem">Ordem manual</option></select></div></div>
    {selected.length>0&&<div className="glass sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-2xl p-3 shadow-float"><span className="mr-auto text-sm font-semibold">{selected.length} selecionados</span><Button size="sm" variant="outline" onClick={()=>void run(()=>demoProducts.setProductsStatus(selected,"publicado"),"Produtos publicados.")}>Publicar</Button><Button size="sm" variant="outline" onClick={()=>void run(()=>demoProducts.setProductsStatus(selected,"rascunho"),"Produtos passaram a rascunho.")}>Rascunho</Button><Button size="sm" variant="outline" onClick={()=>void run(()=>demoProducts.setProductsStatus(selected,"arquivado"),"Produtos arquivados.")}>Arquivar</Button><Button size="sm" variant="outline" onClick={()=>void run(()=>demoProducts.deleteProducts(selected),"Produtos eliminados.")}>Eliminar</Button><Button size="sm" variant="ghost" onClick={()=>setSelected([])}>Fechar</Button></div>}
    {loading?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((n)=><div key={n} className="h-72 animate-pulse rounded-2xl bg-secondary"/>)}</div>:filtered.length===0?<div className="rounded-3xl border border-dashed border-border bg-card px-5 py-14 text-center"><Package className="mx-auto size-10 text-sage-deep"/><h2 className="mt-4 font-display text-xl font-semibold">Ainda não tem produtos</h2><p className="mt-2 text-sm text-muted-foreground">Adicione o primeiro produto para ele aparecer na sua vitrine.</p><Button className="mt-5" onClick={()=>window.location.assign("/painel/produtos/novo")}><Plus/> Adicionar produto</Button></div>:<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((p)=> <article key={p.id} className="overflow-hidden rounded-2xl border border-border bg-card"><label className="absolute ml-3 mt-3 z-10 rounded-full bg-card p-1.5"><input type="checkbox" checked={selected.includes(p.id)} onChange={(e)=>setSelected(e.target.checked?[...selected,p.id]:selected.filter((x)=>x!==p.id))} aria-label={"Seleccionar "+p.nome}/></label><button className="block w-full text-left" onClick={()=>window.location.assign("/painel/produtos/"+p.id)}><div className="aspect-[4/5] bg-secondary"><img src={p.imagens[0]} alt={p.nome} loading="lazy" className="size-full object-cover"/></div><div className="p-4"><h2 className="truncate font-semibold">{p.nome}</h2><p className="mt-1 font-semibold">{money(p.preco,p.moeda)}</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-secondary px-2.5 py-1 text-xs">{statusLabel[p.estado]}</span><span className="rounded-full bg-sage-soft px-2.5 py-1 text-xs text-sage-deep">{demoProducts.getStockState(p.stock)}</span></div></div></button><div className="flex items-center justify-between border-t border-border px-3 py-2"><Button size="sm" variant="ghost" onClick={()=>void run(()=>demoProducts.duplicateProduct(p.id),"Produto duplicado.")}><Copy/> Duplicar</Button><div className="flex gap-1"><Button size="icon" variant="ghost" aria-label="Subir produto" onClick={()=>{const i=items.findIndex(x=>x.id===p.id);if(i>0){const next=[...items];const current = next[i]!; next[i] = next[i - 1]!; next[i - 1] = current;void run(()=>demoProducts.reorderProducts(next.map(x=>x.id)),"Ordem actualizada.");}}}><ArrowUp/></Button><Button size="icon" variant="ghost" aria-label="Descer produto" onClick={()=>{const i=items.findIndex(x=>x.id===p.id);if(i>=0&&i<items.length-1){const next=[...items];const current = next[i]!; next[i] = next[i + 1]!; next[i + 1] = current;void run(()=>demoProducts.reorderProducts(next.map(x=>x.id)),"Ordem actualizada.");}}}><ArrowDown/></Button><Button size="icon" variant="ghost" aria-label="Eliminar produto" onClick={()=>{if(window.confirm("Eliminar este produto?"))void run(()=>demoProducts.deleteProducts([p.id]),"Produto eliminado.");}}><Trash2/></Button></div></div></article>)}</div>}
    <div className="flex justify-end gap-2"><Button variant="outline" onClick={()=>window.location.assign("/loja/"+storeSlug)}>Ver na vitrine</Button><Button variant="outline" onClick={()=>window.location.assign("/painel/produtos/categorias")}>Gerir categorias</Button></div>
  </section>;
}

export function ProductManager(props: { mode?: Mode; productId?: string }) {
  return <PainelLayout currentPage="produtos"><ProductManagerContent {...props} /></PainelLayout>;
}
