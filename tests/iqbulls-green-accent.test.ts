import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/app/restrained-theme.css", "utf8");

describe("IQBulls green brand accent", () => {
  it("defines one reusable brand-green system", () => {
    expect(css).toContain("--iqbulls-green: #73e1a6");
    expect(css).toContain("--iqbulls-green-dim: rgb(115 225 166 / 13%)");
  });

  it("uses green for selected navigation and workspace controls", () => {
    expect(css).toMatch(/\.bottom-tab-item\.active[\s\S]*var\(--iqbulls-green\)/);
    expect(css).toMatch(/\.surface-slicer-pill:is\(\.is-active, \[aria-checked="true"\]\)[\s\S]*var\(--iqbulls-green\)/);
    expect(css).toMatch(/retirement-workspace-tabs a\[aria-current="page"\][\s\S]*var\(--iqbulls-green\)/);
  });

  it("extends green to quote selections, focus and primary empty-state action", () => {
    expect(css).toContain(".company-producer-page .price-range-tabs button.active");
    expect(css).toContain(".company-producer-page .watchlist-track.is-tracked");
    expect(css).toContain("outline-color: var(--iqbulls-green)");
    expect(css).toMatch(/\.watchlist-empty-action \{[\s\S]*var\(--iqbulls-green-strong\)/);
  });
});
