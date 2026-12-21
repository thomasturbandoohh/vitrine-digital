import { createFileRoute } from "@tanstack/react-router";
import { StoreEditor } from "@/components/painel/StoreEditor";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel/vitrine")({
  head: () => ({ meta: [{ title: "A minha vitrine · Painel · " + PLATFORM_NAME }] }),
  component: StoreEditor,
});
