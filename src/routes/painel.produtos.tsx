import { createFileRoute } from "@tanstack/react-router";
import { ProductManager } from "@/components/produtos/ProductManager";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel/produtos")({
  head: () => ({ meta: [{ title: "Produtos · " + PLATFORM_NAME }] }),
  component: () => <ProductManager mode="list" />,
});
