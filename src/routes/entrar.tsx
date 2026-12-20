import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account/AuthPages";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/entrar")({
  head: () => ({ meta: [{ title: "Entrar · " + PLATFORM_NAME }] }),
  component: () => <AccountPage mode="signin" />,
});
