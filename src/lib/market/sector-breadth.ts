type Sector = { ticker: string; name: string; regularChangePercent?: number | null };

/** One comparable window for all sector funds, including outside trading hours. */
export function sectorBreadth(sectors: Sector[]) {
  const ranked = sectors.flatMap(({ ticker, name, regularChangePercent: move }) =>
    typeof move === "number" && Number.isFinite(move)
      ? [{ ticker, name, move: Number(move.toFixed(2)) }] : [],
  ).sort((a, b) => b.move - a.move);
  const up = ranked.filter(row => row.move > 0).length;
  const down = ranked.filter(row => row.move < 0).length;
  return { ranked, up, down, flat: ranked.length - up - down, missing: sectors.length - ranked.length };
}
