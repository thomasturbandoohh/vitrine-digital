import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account/AuthPages";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/criar-conta")({
  head: () => ({ meta: [{ title: "Criar conta · " + PLATFORM_NAME }] }),
  component: () => <AccountPage mode="signup" />,
});
