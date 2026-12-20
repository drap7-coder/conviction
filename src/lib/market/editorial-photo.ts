export function editorialFocalPoint(themeId: string): string {
  const focalPoints: Record<string, string> = {
    "ai-compute": "50% 42%",
    "rates-fed": "50% 36%",
    "energy-oil": "50% 48%",
    "crypto-liquidity": "50% 44%",
    "trade-supply": "50% 46%",
    "consumer-demand": "50% 40%",
  };
  return focalPoints[themeId] ?? "50% 42%";
}
