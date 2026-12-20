import { describe, expect, it } from "vitest";

import { DEFAULT_REGION, formatPrice } from "@/hooks/use-region";

describe("região e preços de demonstração", () => {
  it("começa em Angola", () => {
    expect(DEFAULT_REGION).toBe("AO");
  });

  it("mostra o preço na moeda da região", () => {
    expect(formatPrice(68, "AO")).toBe("68.000 Kz");
    expect(formatPrice(68, "PT")).toBe("68 €");
    expect(formatPrice(68, "BR")).toBe("R$ 408");
  });
});
