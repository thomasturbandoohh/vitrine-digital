import { toast } from "sonner";

/**
 * Nesta fase só existe a landing page: os botões são clicáveis,
 * mas apenas informam que a funcionalidade chega nas próximas fases.
 */
export function comingSoon(feature: string) {
  toast(feature, {
    description: "Esta funcionalidade estará disponível nas próximas fases.",
    id: "coming-soon",
  });
}
