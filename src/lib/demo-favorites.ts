import { demoAuth } from "@/lib/demo-auth";
export type FavoriteItem={id:string;type:"store"|"product"};
const KEY="demo:favorites:";
const PENDING="demo:favorites:pending";
const wait=()=>new Promise<void>(r=>setTimeout(r,450));
function read(userId:string):FavoriteItem[]{try{return JSON.parse(localStorage.getItem(KEY+userId)||"[]") as FavoriteItem[]}catch{return[]}}
async function current(){const user=await demoAuth.getSession();if(!user)throw new Error("Entre na sua conta para guardar favoritos.");return user;}
export const demoFavorites={
 async listFavorites():Promise<FavoriteItem[]>{await wait();const user=await current();return read(user.id);},
 async toggleFavoriteStore(id:string):Promise<boolean>{await wait();const user=await current();const items=read(user.id);const exists=items.some(x=>x.id===id&&x.type==="store");const next=exists?items.filter(x=>!(x.id===id&&x.type==="store")):[...items,{id,type:"store" as const}];localStorage.setItem(KEY+user.id,JSON.stringify(next));return !exists;},
 async toggleFavoriteProduct(id:string):Promise<boolean>{await wait();const user=await current();const items=read(user.id);const exists=items.some(x=>x.id===id&&x.type==="product");const next=exists?items.filter(x=>!(x.id===id&&x.type==="product")):[...items,{id,type:"product" as const}];localStorage.setItem(KEY+user.id,JSON.stringify(next));return !exists;},
 async isFavorite(id:string,type:"store"|"product"):Promise<boolean>{await wait();const user=await current();return read(user.id).some(x=>x.id===id&&x.type===type);},
 savePending(item:FavoriteItem){try{localStorage.setItem(PENDING,JSON.stringify(item));}catch{ /* Browser storage may be unavailable. */ }},
 async completePending():Promise<void>{const raw=localStorage.getItem(PENDING);if(!raw)return;try{const item=JSON.parse(raw) as FavoriteItem;const user=await current();const list=read(user.id);if(!list.some(x=>x.id===item.id&&x.type===item.type))list.push(item);localStorage.setItem(KEY+user.id,JSON.stringify(list));localStorage.removeItem(PENDING);}catch { /* Browser storage or optional sharing may be unavailable. */ }},
};
