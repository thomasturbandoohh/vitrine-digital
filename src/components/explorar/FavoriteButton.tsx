import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";
import { demoFavorites } from "@/lib/demo-favorites";
export function FavoriteButton({id,type,className="",onChange}:{id:string;type:"store"|"product";className?:string;onChange?:((saved:boolean)=>void) | undefined}){
 const {user,status}=useAuth();const [saved,setSaved]=useState(false);const [open,setOpen]=useState(false);
 useEffect(()=>{let active=true;if(status==="authenticated")void demoFavorites.isFavorite(id,type).then(v=>{if(active)setSaved(v)}).catch(()=>{});else setSaved(false);return()=>{active=false}},[id,type,status,user?.id]);
 const toggle=async()=>{if(status!=="authenticated"){demoFavorites.savePending({id,type});setOpen(true);return;}try{const next=type==="store"?await demoFavorites.toggleFavoriteStore(id):await demoFavorites.toggleFavoriteProduct(id);setSaved(next);onChange?.(next);if(!onChange)toast(next?"Adicionado aos favoritos":"Removido dos favoritos",{description:next?"Pode encontrar este item na sua área de favoritos.":undefined});}catch{toast.error("Não foi possível actualizar os favoritos.");}};
 return <><Button type="button" variant="outline" size="icon" aria-label={saved?"Remover dos favoritos":"Guardar nos favoritos"} aria-pressed={saved} className={"rounded-full bg-card/95 "+className} onClick={e=>{e.preventDefault();e.stopPropagation();void toggle();}}><Heart className={"size-4 transition-transform duration-200 active:scale-[0.85] "+(saved?"fill-sage text-sage":"")}/></Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="rounded-3xl sm:max-w-md"><DialogHeader><DialogTitle>Crie uma conta para guardar favoritos</DialogTitle><DialogDescription>Entre ou crie uma conta para guardar lojas e produtos e encontrá-los mais tarde.</DialogDescription></DialogHeader><DialogFooter className="flex-col gap-2 sm:flex-col"><Button className="w-full" onClick={()=>window.location.assign("/criar-conta?tipo=comprador&returnTo=%2Fconta%2Ffavoritos")}>Criar conta</Button><Button variant="outline" className="w-full" onClick={()=>window.location.assign("/entrar?returnTo=%2Fconta%2Ffavoritos")}>Entrar</Button></DialogFooter></DialogContent></Dialog></>;
}
