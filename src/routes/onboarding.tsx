import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage } from "@/components/account/OnboardingPage";
import { PLATFORM_NAME } from "@/config/site";
export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Configuração inicial · " + PLATFORM_NAME }] }),
  component: OnboardingPage,
});
