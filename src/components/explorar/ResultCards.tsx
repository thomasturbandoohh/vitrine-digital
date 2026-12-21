import { Link } from "@tanstack/react-router";
import type { CatalogStore,CatalogProduct } from "@/lib/demo-catalog";
import { FavoriteButton } from "./FavoriteButton";
function money(price:number,currency:string){return new Intl.NumberFormat("pt-PT",{style:"currency",currency}).format(price)}
export function StoreResultCard({store,onFavoriteChange}:{store:CatalogStore;onFavoriteChange?:(saved:boolean)=>void}){
 return <article className="group overflow-hidden rounded-3xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-soft">
  <Link to="/loja/$slug" params={{slug:store.slug}} className="block">
   <div className="relative aspect-[16/9] overflow-hidden bg-sand"><img src={store.cover} alt={"Capa da "+store.name} className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"/><span className="absolute bottom-3 left-3 flex size-12 items-center justify-center overflow-hidden rounded-2xl border-2 border-card bg-card text-sm font-bold shadow-soft">{store.logo ? <img src={store.logo} alt={"Logótipo de "+store.name} className="size-full object-cover"/> : store.initials}</span></div>
   <div className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-display text-lg font-semibold">{store.name}</h3><p className="mt-1 text-xs text-muted-foreground">{store.category} · {store.city}, {store.country}</p></div>{store.isOpen&&<span className="shrink-0 rounded-full bg-sage-soft px-2.5 py-1 text-[10px] font-semibold text-sage-deep">Aberto agora</span>}</div><p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{store.description}</p></div>
  </Link>
  <div className="flex items-center gap-2 px-4 pb-4"><div className="flex min-w-0 flex-1 gap-1.5">{store.products.slice(0,3).map(p=><img key={p.id} src={p.image} alt={p.name} className="size-12 rounded-xl object-cover bg-secondary"/>)}</div><FavoriteButton id={store.id} type="store" onChange={onFavoriteChange}/></div>
 </article>;
}
export function ProductResultCard({product,onFavoriteChange}:{product:CatalogProduct;onFavoriteChange?:(saved:boolean)=>void}){
 return <article className="group min-w-0 overflow-hidden rounded-3xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-soft">
  <div className="relative"><Link to="/loja/$slug/p/$produtoId" params={{slug:product.storeSlug,produtoId:product.id}} className="block"><div className="aspect-[4/5] overflow-hidden bg-sand"><img src={product.image} alt={product.name} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"/></div></Link>{product.discount&&<span className="absolute left-3 top-3 rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage-deep">Com desconto</span>}<div className="absolute right-3 top-3"><FavoriteButton id={product.id} type="product" onChange={onFavoriteChange}/></div></div>
  <div className="p-3.5"><Link to="/loja/$slug/p/$produtoId" params={{slug:product.storeSlug,produtoId:product.id}}><h3 className="truncate text-sm font-semibold">{product.name}</h3></Link><p className="mt-1 text-xs text-muted-foreground">{product.storeName}</p><div className="mt-2 flex items-center gap-2"><span className="font-semibold">{money(product.price,product.currency)}</span>{product.oldPrice&&<span className="text-xs text-muted-foreground line-through">{money(product.oldPrice,product.currency)}</span>}</div></div>
 </article>;
}
