import { createFileRoute } from "@tanstack/react-router";
import { AccountArea } from "@/components/account/AccountArea";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/conta/definicoes")({
  head: () => ({ meta: [{ title: "Definições · " + PLATFORM_NAME }] }),
  component: () => <AccountArea page="settings" />,
});
