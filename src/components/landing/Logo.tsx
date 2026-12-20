import { PLATFORM_NAME } from "@/config/site";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-foreground" />
      <g
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-background"
      >
        <path d="M9 13.5 11 9h10l2 4.5" />
        <path d="M9 13.5a2.33 2.33 0 0 0 4.67 0 2.33 2.33 0 0 0 4.66 0 2.33 2.33 0 0 0 4.67 0" />
        <path d="M10.5 17.5V23h11v-5.5" />
      </g>
      <circle cx="16" cy="20.6" r="1.7" className="fill-sage-light" />
    </svg>
  );
}

export function Logo({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark className={inverse ? "rounded-[9px] ring-1 ring-background/20" : ""} />
      <span className="truncate font-display text-[15px] font-bold tracking-tight">
        {PLATFORM_NAME}
      </span>
    </span>
  );
}
