import { createFileRoute } from "@tanstack/react-router";
import { PainelDashboard } from "@/components/painel/PainelDashboard";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel")({
  head: () => ({ meta: [{ title: "Painel do vendedor · " + PLATFORM_NAME }] }),
  component: PainelDashboard,
});
