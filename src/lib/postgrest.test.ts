import { describe, expect, it } from "vitest";
import { escaparFiltroPostgrest } from "./postgrest";

describe("escaparFiltroPostgrest", () => {
  it("escapa comas, paréntesis y barras invertidas", () => {
    expect(escaparFiltroPostgrest("a,b")).toBe("a\\,b");
    expect(escaparFiltroPostgrest("(x)")).toBe("\\(x\\)");
    expect(escaparFiltroPostgrest("a\\b")).toBe("a\\\\b");
  });

  it("deja igual el texto normal", () => {
    expect(escaparFiltroPostgrest("iPhone 12")).toBe("iPhone 12");
  });
});
