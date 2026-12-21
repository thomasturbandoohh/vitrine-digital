import {createFileRoute} from "@tanstack/react-router";
import {ExplorePage} from "@/components/explorar/ExplorePage";
import {PLATFORM_NAME} from "@/config/site";
export const Route=createFileRoute("/explorar/")({head:()=>({meta:[{title:"Explorar · "+PLATFORM_NAME}]}),component:()=> <ExplorePage/>});
