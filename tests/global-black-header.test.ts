import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("shared black masthead and market tape", () => {
  it("mounts one ticker without a route allowlist or a second Home snapshot", () => {
    const tape = read("src/components/MarketTape.tsx");
    const frame = read("src/components/AppFrame.tsx");

    expect(frame.match(/<MarketTape \/>/g)).toHaveLength(1);
    expect(frame).not.toContain("<HomeSessionStrip />");
    expect(tape).not.toContain("usePathname");
    expect(tape).toContain("Pause market ticker");
  });

  it("keeps the shared masthead and tape on one dark surface", () => {
    const css = read("src/app/restrained-theme.css");

    expect(css).toMatch(/\.app-header:has\(\+ \.market-tape\)[^{]*\{[^}]*background:\s*rgb\(20 26 33 \/ 97%\)/s);
    expect(css).toMatch(/\.app-header:has\(\+ \.market-tape\) \+ \.market-tape[^{]*\{[^}]*background:\s*rgb\(20 26 33 \/ 98%\)/s);
    expect(css).toContain("color: #73e1a6;");
    expect(css).toContain("color: #ef8b84;");
  });
});
