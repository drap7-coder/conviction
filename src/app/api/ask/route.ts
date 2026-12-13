import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { getLivePrice } from "@/lib/market/live-quote";
import { fetchStockQuotes, type StockQuote } from "@/lib/market/quotes";

export const maxDuration = 30;

const BASE_TICKERS = ["SPY", "QQQ", "DIA", "GLD", "USO", "BTC-USD"];
const KEYWORD_TICKERS: Array<[RegExp, string[]]> = [
  [/tech|nasdaq|ai|chip/i, ["QQQ", "XLK", "NVDA"]],
  [/rate|yield|fed|bond|mortgage/i, ["TLT", "IEF", "QQQ"]],
  [/oil|energy|gas|inflation/i, ["USO", "XLE", "GLD"]],
  [/gold|safe haven|defensive/i, ["GLD", "TLT", "SPY"]],
  [/crypto|bitcoin|ethereum/i, ["BTC-USD", "ETH-USD", "QQQ"]],
];

function cleanPathname(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  return value.slice(0, 160).replace(/[^a-zA-Z0-9/_.%-]/g, "");
}

function questionTickers(question: string, pathname: string): string[] {
  const tickers = new Set(BASE_TICKERS);
  const pageTicker = pathname.match(/^\/companies\/([A-Za-z0-9.^%-]+)/)?.[1];
  if (pageTicker) tickers.add(decodeURIComponent(pageTicker).toUpperCase());
  for (const [pattern, matches] of KEYWORD_TICKERS) {
    if (pattern.test(question)) matches.forEach((ticker) => tickers.add(ticker));
  }
  for (const match of question.matchAll(/(?:\$|\b)([A-Z]{1,5})(?:\b)/g)) {
    if (!["I", "A", "THE", "WHY", "WHAT", "HOW"].includes(match[1])) tickers.add(match[1]);
  }
  return Array.from(tickers).slice(0, 10);
}

function quoteLine(quote: StockQuote): string {
  const live = getLivePrice(quote);
  const price = live.price ?? quote.price;
  const move = live.changePercent ?? quote.changePercent;
  const priceText = price === null ? "price unavailable" : `${quote.currency === "USD" || !quote.currency ? "$" : ""}${price.toFixed(2)}`;
  const moveText = move === null ? "move unavailable" : `${move >= 0 ? "+" : ""}${move.toFixed(2)}%`;
  return `${quote.ticker}: ${priceText}, ${moveText}, session ${live.label || quote.marketState || "unknown"}, as of ${quote.asOf || "latest provider update"}`;
}

function fallbackAnswer(question: string, quotes: StockQuote[]): string {
  const available = quotes.filter((quote) => quote.price !== null || getLivePrice(quote).price !== null);
  const lead = available.slice(0, 4).map((quote) => {
    const live = getLivePrice(quote);
    const move = live.changePercent ?? quote.changePercent;
    return `${quote.ticker} ${move === null ? "is awaiting a current move" : `${move >= 0 ? "+" : ""}${move.toFixed(2)}%`}`;
  });
  const context = lead.length ? lead.join(", ") : "current quotes are temporarily limited";
  return `Here is the current market context for “${question}”: ${context}. Compare the move across related assets in Pulse and check the linked News feed for the catalyst. The numbers can show what is moving; the exact cause may require confirmation from the latest reporting.`;
}

export async function POST(request: NextRequest) {
  let body: { question?: unknown; pathname?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A valid question is required." }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 300) : "";
  const pathname = cleanPathname(body.pathname);
  if (question.length < 3) {
    return NextResponse.json({ error: "Ask a slightly more specific question." }, { status: 400 });
  }

  const tickers = questionTickers(question, pathname);
  const quotes = await fetchStockQuotes(tickers);
  const quoteContext = quotes.map(quoteLine).join("\n");
  const asOf = new Date().toISOString();
  let answer = fallbackAnswer(question, quotes);
  let mode: "ai" | "market-context" = "market-context";

  if (process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN) {
    try {
      const result = await generateText({
        model: "openai/gpt-6.2-sol-fast",
        instructions: "You are IQBulls, a calm market explainer for everyday investors. Answer in plain English in 2 short paragraphs, 120 words maximum. Lead with the direct answer. Use only the supplied market data for numerical claims. Clearly distinguish observed movement from possible explanations. Never give personalized investment instructions, price targets, or certainty about causation. Do not use markdown headings or bullet lists.",
        prompt: `Question: ${question}\nCurrent page: ${pathname}\nTimestamp: ${asOf}\n\nMarket data:\n${quoteContext || "No current quotes available."}`,
        maxOutputTokens: 300,
        abortSignal: AbortSignal.timeout(12_000),
      });
      if (result.text.trim()) {
        answer = result.text.trim();
        mode = "ai";
      }
    } catch {
      // The quote-grounded fallback keeps the feature useful during AI outages.
    }
  }

  const sourceTickers = quotes.slice(0, 4).map((quote) => quote.ticker);
  const sources = [
    ...sourceTickers.map((ticker) => ({ label: `${ticker} quote`, href: `/companies/${encodeURIComponent(ticker)}` })),
    { label: "Pulse market dashboard", href: "/pulse" },
    { label: "IQBulls News", href: "/news" },
  ];

  return NextResponse.json(
    { answer, asOf, mode, sources },
    { headers: { "Cache-Control": "no-store" } },
  );
}
