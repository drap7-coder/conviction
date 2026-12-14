import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("shared black masthead and market tape", () => {
  it("uses the richer session deck on Home and the tape on deeper pages", () => {
    const tape = read("src/components/MarketTape.tsx");
    const frame = read("src/components/AppFrame.tsx");

    expect(tape).not.toContain('  "/",');
    expect(frame).toContain("<HomeSessionStrip />");
    expect(tape).toContain('"/retirement"');
    expect(tape).toContain('pathname.startsWith("/companies/")');
  });

  it("keeps the shared masthead and tape on one dark surface", () => {
    const css = read("src/app/restrained-theme.css");

    expect(css).toMatch(/\.app-header:has\(\+ \.market-tape\)[^{]*\{[^}]*background:\s*rgb\(23 25 28 \/ 97%\)/s);
    expect(css).toMatch(/\.app-header:has\(\+ \.market-tape\) \+ \.market-tape[^{]*\{[^}]*background:\s*rgb\(23 25 28 \/ 98%\)/s);
    expect(css).toContain("color: #73e1a6;");
    expect(css).toContain("color: #ef8b84;");
  });
});
