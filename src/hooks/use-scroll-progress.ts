import { useEffect, useRef } from "react";

/**
 * Escreve em --p (0 a 1) o progresso do elemento durante o scroll.
 * Usado para efeitos discretos de profundidade e linhas de progresso.
 */
export function useScrollProgress<T extends HTMLElement>(start = 0.85, extra = 0) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * start - rect.top) / (rect.height + vh * extra);
      el.style.setProperty("--p", Math.min(1, Math.max(0, raw)).toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [start, extra]);

  return ref;
}
