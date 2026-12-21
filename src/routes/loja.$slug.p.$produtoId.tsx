import {createFileRoute} from "@tanstack/react-router";
import {ProductPage} from "@/components/explorar/ProductPage";
import {PLATFORM_NAME} from "@/config/site";
export const Route=createFileRoute("/loja/$slug/p/$produtoId")({head:({params})=>({meta:[{title:params.produtoId+" · "+PLATFORM_NAME},{name:"description",content:"Detalhes do produto na vitrine digital."}]}),component:ProductRoute});
function ProductRoute(){const {slug,produtoId}=Route.useParams();return <ProductPage slug={slug} productId={produtoId}/>;}
