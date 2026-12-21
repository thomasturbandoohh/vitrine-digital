import { createFileRoute } from "@tanstack/react-router";
import { ProductManager } from "@/components/produtos/ProductManager";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel/produtos/categorias")({
  head: () => ({ meta: [{ title: "Categorias · " + PLATFORM_NAME }] }),
  component: () => <ProductManager mode="categories" />,
});
