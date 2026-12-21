import { createFileRoute } from "@tanstack/react-router";
import { ComingSoonScreen } from "@/components/painel/ComingSoonScreen";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel/produtos")({
  head: () => ({ meta: [{ title: "Produtos · Painel · " + PLATFORM_NAME }] }),
  component: () => <ComingSoonScreen page="produtos" />,
});
