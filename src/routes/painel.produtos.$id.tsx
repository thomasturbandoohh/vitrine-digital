import { createFileRoute } from "@tanstack/react-router";
import { ProductManager } from "@/components/produtos/ProductManager";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel/produtos/$id")({
  head: () => ({ meta: [{ title: "Editar produto · " + PLATFORM_NAME }] }),
  component: function EditProductRoute() {
    const { id } = Route.useParams();
    return <ProductManager mode="form" productId={id} />;
  },
});
