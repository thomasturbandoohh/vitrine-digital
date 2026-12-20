import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account/AuthPages";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/verificar-email")({
  head: () => ({ meta: [{ title: "Confirmar e-mail · " + PLATFORM_NAME }] }),
  component: () => <AccountPage mode="verify" />,
});
