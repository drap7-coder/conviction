// ── Lightweight RSS news fetcher ──
// Fetches Yahoo Finance RSS by ticker to provide real recent headlines.
// No API key required. Degrades to empty on fetch/parse errors.

import { parseRssXml, stripHtml, type RssItem } from "../rss";
import type { EvidenceEvent } from "./types";

const YAHOO_RSS_BASE = "https://finance.yahoo.com/rss/headline";
/** Alternate Yahoo feed — stays up when finance.yahoo.com/rss returns 429. */
const YAHOO_RSS_FALLBACK = "https://feeds.finance.yahoo.com/rss/2.0/headline";

function publisherFromItem(item: RssItem, sourceLabel: string): string {
  const source = stripHtml(item.source).trim();
  if (source) return source;
  return sourceLabel.replace(/\s+RSS$/i, "");
}

function cleanPublisherSuffix(title: string, publisher: string): string {
  const clean = stripHtml(title);
  if (!publisher) return clean;
  const escaped = publisher.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return clean.replace(new RegExp(`\\s[-–—]\\s${escaped}$`, "i"), "").trim();
}

// Coalesce concurrent readers without retaining user data or failed promises.
// The Next data cache shares successful public responses across routes.
const pendingFeeds = new Map<string, Promise<string | null>>();

function fetchRssXml(url: string) {
  const pending = pendingFeeds.get(url);
  if (pending) return pending;
  const task = loadFeed(url).finally(() => pendingFeeds.delete(url));
  pendingFeeds.set(url, task);
  return task;
}

async function loadFeed(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "IQBulls/1.0 (https://iqbulls.com/about)" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

function itemsToEvents(
  items: RssItem[],
  ticker: string,
  limit: number,
  sourceLabel: string,
): EvidenceEvent[] {
  const events: EvidenceEvent[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    if (events.length >= limit) break;

    // Never present undated or malformed items as newly published.
    const published = Date.parse(item.pubDate);
    const url = URL.parse(item.link);
    if (!Number.isFinite(published) || !url || !["https:", "http:"].includes(url.protocol) || url.username || url.password) continue;
    const dedupKey = item.title.toLowerCase().slice(0, 80);
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const date = new Date(published).toISOString();
    const description = stripHtml(item.description).slice(0, 300);
    const publisher = publisherFromItem(item, sourceLabel);

    events.push({
      id: `rss-${ticker}-${date}-${events.length}`,
      ticker: ticker.toUpperCase(),
      type: "material-news",
      direction: "neutral",
      title: cleanPublisherSuffix(item.title, publisher).slice(0, 200),
      summary: description || "No summary available.",
      source: "publisher",
      sourceUrl: item.link,
      date,
      disclosureDelay: 0,
      size: 0.5,
      strength: 0.5,
      isContradiction: false,
      aiExplanation: `Sourced RSS headline from ${sourceLabel}.`,
      metadata: {
        publisher,
        imageUrl: item.imageUrl,
        transactionClass: sourceLabel,
      },
    });
  }

  return events;
}

export async function fetchRssNews(
  ticker: string,
  limit = 5,
): Promise<EvidenceEvent[]> {
  const upper = ticker.toUpperCase();
  const yahooUrls = [
    `${YAHOO_RSS_BASE}?s=${encodeURIComponent(upper)}`,
    `${YAHOO_RSS_FALLBACK}?s=${encodeURIComponent(upper)}&region=US&lang=en-US`,
  ];
  for (const yahooUrl of yahooUrls) {
    const yahooXml = await fetchRssXml(yahooUrl);
    if (!yahooXml) continue;
    const yahooItems = parseRssXml(yahooXml);
    const events = itemsToEvents(yahooItems, upper, limit, "Yahoo Finance RSS");
    if (events.length) return events;
  }

  return [];
}
