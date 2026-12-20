import type { MouseEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Reveal } from "./Reveal";
import { scrollToSection } from "./scroll";

/** Link que faz scroll suave até uma secção da própria página. */
export function SectionLink({
  to,
  children,
  className,
  onNavigate,
  current,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
  current?: boolean;
}) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate?.();
    scrollToSection(to);
  };
  return (
    <a
      href={`#${to}`}
      onClick={handleClick}
      className={className}
      {...(current ? { "aria-current": "true" as const } : {})}
    >
      {children}
    </a>
  );
}

export function Eyebrow({ children, inverse = false }: { children: ReactNode; inverse?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]",
        inverse ? "text-sage-light" : "text-sage-deep",
      )}
    >
      <span className={cn("h-px w-6", inverse ? "bg-sage-light" : "bg-sage")} />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  inverse = false,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  inverse?: boolean;
  className?: string;
}) {
  return (
    <Reveal
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}
    >
      <Eyebrow inverse={inverse}>{eyebrow}</Eyebrow>
      <h2 className="mt-4 text-3xl font-semibold leading-[1.1] sm:text-4xl lg:text-[2.75rem]">
        {title}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            inverse ? "text-background/70" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}

export function StoreAvatar({
  initials,
  tone,
  className,
}: {
  initials: string;
  tone: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold",
        tone,
        className,
      )}
    >
      {initials}
    </span>
  );
}

export function ProductImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={720}
      height={720}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={cn("aspect-square w-full bg-sand object-cover", className)}
    />
  );
}
