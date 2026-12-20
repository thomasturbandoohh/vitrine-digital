import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account/AuthPages";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/recuperar-senha")({
  head: () => ({ meta: [{ title: "Recuperar senha · " + PLATFORM_NAME }] }),
  component: () => <AccountPage mode="reset" />,
});
