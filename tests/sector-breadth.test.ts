import { expect, it } from "vitest";
import { sectorBreadth } from "@/lib/market/sector-breadth";

it("compares regular-session moves, including rounded flats, and separates unavailable funds", () => {
  const rows = [-1, 0.004, 2, null, NaN, 0.1].map((regularChangePercent,i) => ({
    name: String(i), ticker: String(i), regularChangePercent, extendedChangePercent: 3,
  }));
  const result = sectorBreadth(rows);
  expect(result).toMatchObject({up:2, down:1, flat:1, missing:2});
  expect(result.ranked.map(r => r.move)).toEqual([2,.1,0,-1]);
  expect(rows[0].regularChangePercent).toBe(-1);
});
