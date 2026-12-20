import { ChevronDown, Globe } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { regions, useRegion } from "@/hooks/use-region";
import type { RegionCode } from "@/hooks/use-region";
import { cn } from "@/lib/utils";

/** Mensagem curta ao trocar de região: os preços de exemplo mudam de moeda. */
export function useRegionChange() {
  const { region, setRegion } = useRegion();
  return (code: RegionCode) => {
    if (code === region) return;
    setRegion(code);
    const next = regions.find((r) => r.code === code);
    if (next) {
      toast(`Região: ${next.name}`, {
        description: `Os preços de demonstração passam a aparecer em ${next.currency}.`,
        id: "region",
      });
    }
  };
}

export function RegionSelect({
  className,
  inverse = false,
  align = "end",
}: {
  className?: string;
  inverse?: boolean;
  align?: "start" | "end";
}) {
  const { region, regionName } = useRegion();
  const change = useRegionChange();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Região: ${regionName}`}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
          inverse
            ? "border border-background/20 text-background hover:bg-background/10"
            : "text-foreground hover:bg-foreground/5",
          className,
        )}
      >
        <Globe className="size-4 opacity-70" />
        <span>{regionName}</span>
        <ChevronDown className="size-3.5 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} sideOffset={10} className="min-w-44 rounded-2xl p-1.5">
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          Região
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={region}
          onValueChange={(value) => {
            const next = regions.find((r) => r.code === value);
            if (next) change(next.code);
          }}
        >
          {regions.map((r) => (
            <DropdownMenuRadioItem key={r.code} value={r.code} className="cursor-pointer rounded-xl">
              <span className="flex-1">{r.name}</span>
              <span className="text-xs text-muted-foreground">{r.code}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
