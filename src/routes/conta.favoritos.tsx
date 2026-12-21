import {createFileRoute} from "@tanstack/react-router";
import {FavoritesPage} from "@/components/explorar/FavoritesPage";
import {PLATFORM_NAME} from "@/config/site";
export const Route=createFileRoute("/conta/favoritos")({head:()=>({meta:[{title:"Favoritos · "+PLATFORM_NAME}]}),component:FavoritesPage});
