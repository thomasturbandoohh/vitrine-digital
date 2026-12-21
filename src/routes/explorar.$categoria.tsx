import {createFileRoute} from "@tanstack/react-router";
import {ExplorePage} from "@/components/explorar/ExplorePage";
import {PLATFORM_NAME} from "@/config/site";
export const Route=createFileRoute("/explorar/$categoria")({head:({params})=>({meta:[{title:params.categoria+" · Explorar · "+PLATFORM_NAME}]}),component:CategoryExplore});
function CategoryExplore(){const {categoria}=Route.useParams();const category=categoria.replaceAll("-"," ");return <ExplorePage category={category.charAt(0).toUpperCase()+category.slice(1)}/>;}
