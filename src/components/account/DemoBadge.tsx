import { FlaskConical, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function DemoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <TooltipProvider delayDuration={250}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex cursor-help items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-deep">
            <FlaskConical className="size-3.5" />
            {compact ? "Demo" : "Modo demonstração"}
            <Info className="size-3 opacity-60" />
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-64 rounded-xl bg-foreground px-3 py-2 text-background">
          Esta é uma versão de demonstração. Nenhum dado sai do seu dispositivo. Não utilize a sua
          senha real.
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
