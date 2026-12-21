import { createFileRoute } from "@tanstack/react-router";
import { ComingSoonScreen } from "@/components/painel/ComingSoonScreen";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/painel/divulgacao")({
  head: () => ({ meta: [{ title: "Divulgação · Painel · " + PLATFORM_NAME }] }),
  component: () => <ComingSoonScreen page="divulgacao" />,
});
