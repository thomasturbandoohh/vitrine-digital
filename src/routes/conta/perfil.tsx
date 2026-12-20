import { createFileRoute } from "@tanstack/react-router";
import { AccountArea } from "@/components/account/AccountArea";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/conta/perfil")({
  head: () => ({ meta: [{ title: "Perfil · " + PLATFORM_NAME }] }),
  component: () => <AccountArea page="profile" />,
});
