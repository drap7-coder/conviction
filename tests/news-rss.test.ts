import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchRssNews } from "@/lib/evidence/news-rss";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("RSS news metadata", () => {
  it("preserves the publish time and separates the publisher from the headline", async () => {
    const xml = `
      <rss><channel><item>
        <title><![CDATA[Nvidia expands its AI infrastructure push - Reuters]]></title>
        <link>https://example.com/nvidia</link>
        <description><![CDATA[The company announced a new infrastructure partnership.]]></description>
        <pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <source url="https://reuters.com">Reuters</source>
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(xml, { status: 200 })));

    const events = await fetchRssNews("NVDA", 1);

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      title: "Nvidia expands its AI infrastructure push",
      date: "2026-08-10T20:40:37.000Z",
      metadata: { publisher: "Reuters" },
    });
  });

  it("extracts the largest media:content image and prefers it over description img", async () => {
    const xml = `
      <rss><channel><item>
        <title><![CDATA[Nvidia books another AI order]]></title>
        <link>https://example.com/nvidia-ai</link>
        <description><![CDATA[<img src="https://example.com/small.jpg" /> The company booked another cluster.]]></description>
        <pubDate>Sun, 23 Aug 2026 12:00:00 +0000</pubDate>
        <source url="https://reuters.com">Reuters</source>
        <media:content url="https://s.yimg.com/tiny.jpg" type="image/jpeg" width="86" height="86" />
        <media:content url="https://s.yimg.com/hero.jpg" type="image/jpeg" width="600" height="338" />
        <enclosure url="https://example.com/audio.mp3" type="audio/mpeg" />
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(xml, { status: 200 })));

    const events = await fetchRssNews("NVDA", 1);

    expect(events[0]?.metadata?.imageUrl).toBe("https://s.yimg.com/hero.jpg");
  });

  it("falls back to enclosure, thumbnail, then the first description image", async () => {
    const enclosureXml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Oil jumps</title>
        <link>https://example.com/oil</link>
        <enclosure url="https://media.example.com/oil.png" type="image/png" />
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(enclosureXml, { status: 200 })));
    expect((await fetchRssNews("USO", 1))[0]?.metadata?.imageUrl).toBe("https://media.example.com/oil.png");

    const thumbXml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Bitcoin rally</title>
        <link>https://example.com/btc</link>
        <media:thumbnail url="https://media.example.com/btc-thumb.webp" />
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(thumbXml, { status: 200 })));
    expect((await fetchRssNews("BTC-USD", 1))[0]?.metadata?.imageUrl).toBe("https://media.example.com/btc-thumb.webp");

    const plainThumbXml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Silver climbs</title>
        <link>https://example.com/silver</link>
        <thumbnail url="https://media.example.com/silver.jpg" />
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(plainThumbXml, { status: 200 })));
    expect((await fetchRssNews("SLV", 1))[0]?.metadata?.imageUrl).toBe("https://media.example.com/silver.jpg");

    const descXml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Tariffs widen</title>
        <link>https://example.com/trade</link>
        <description><![CDATA[Story <img src="https://media.example.com/trade.jpg?w=800&amp;h=450" alt="Trade"> body]]></description>
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(descXml, { status: 200 })));
    expect((await fetchRssNews("MCHI", 1))[0]?.metadata?.imageUrl).toBe("https://media.example.com/trade.jpg?w=800&h=450");

    const itunesXml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Fed holds</title>
        <link>https://example.com/fed-audio</link>
        <itunes:image href="https://media.example.com/fed-cover.jpg" />
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(itunesXml, { status: 200 })));
    expect((await fetchRssNews("TLT", 1))[0]?.metadata?.imageUrl).toBe("https://media.example.com/fed-cover.jpg");

    const groupXml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Chips rally</title>
        <link>https://example.com/chips</link>
        <media:group>
          <media:content url="https://media.example.com/chips-hero.jpg" medium="image" width="1200" height="675" />
          <media:thumbnail url="https://media.example.com/chips-thumb.jpg" width="80" height="80" />
        </media:group>
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(groupXml, { status: 200 })));
    expect((await fetchRssNews("NVDA", 1))[0]?.metadata?.imageUrl).toBe("https://media.example.com/chips-hero.jpg");
  });

  it("omits imageUrl when the feed has no usable photo", async () => {
    const xml = `
      <rss><channel><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>
        <title>Rates hold</title>
        <link>https://example.com/fed</link>
        <enclosure url="https://example.com/briefing.mp3" type="audio/mpeg" />
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(xml, { status: 200 })));

    const events = await fetchRssNews("TLT", 1);
    expect(events[0]?.metadata?.imageUrl).toBeNull();
  });

  it("does not mistake a headline clause for a publisher when RSS omits the source", async () => {
    const xml = `
      <rss><channel><item>
        <title><![CDATA[Markets Slide - TSLA, INTC, and NFLX In Focus]]></title>
        <link>https://example.com/markets</link>
        <pubDate>Mon, 10 Aug 2026 23:02:45 +0000</pubDate>
      </item></channel></rss>
    `;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(xml, { status: 200 })));

    const events = await fetchRssNews("INTC", 1);

    expect(events[0]?.metadata?.publisher).toBe("Yahoo Finance");
    expect(events[0]?.title).toBe("Markets Slide - TSLA, INTC, and NFLX In Focus");
  });

  it("falls back to feeds.finance.yahoo.com when the primary Yahoo RSS returns 429", async () => {
    const fallbackXml = `
      <rss><channel><item>
        <title>Fallback oil headline</title>
        <link>https://finance.yahoo.com/energy/articles/fallback-oil.html</link>
        <pubDate>Tue, 01 Sep 2026 12:00:00 +0000</pubDate>
        <source url="https://reuters.com">Reuters</source>
      </item></channel></rss>
    `;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("finance.yahoo.com/rss/headline")) {
        return new Response("Edge: Too Many Requests", { status: 429 });
      }
      if (url.includes("feeds.finance.yahoo.com/rss/2.0/headline")) {
        return new Response(fallbackXml, { status: 200 });
      }
      throw new Error(`unexpected fetch ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const events = await fetchRssNews("USO", 1);
    expect(events).toHaveLength(1);
    expect(events[0]?.title).toBe("Fallback oil headline");
    expect(events[0]?.sourceUrl).toContain("finance.yahoo.com/energy/articles/fallback-oil.html");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("public feed efficiency", () => {
  it("shares simultaneous requests but releases the in-flight entry", async () => {
    const xml = "<rss><item><pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate><title>Report</title><link>https://example.org/story</link></item></rss>";
    const request = vi.fn(async () => new Response(xml));
    vi.stubGlobal("fetch", request);
    const [a,b] = await Promise.all([fetchRssNews("spy"), fetchRssNews("SPY")]);
    expect(a).toEqual(b);
    expect(a).toHaveLength(1);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({next:{revalidate:300}}));
    await fetchRssNews("SPY");
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("stops after the two Yahoo endpoints and retries on a later request", async () => {
    const request = vi.fn(async (_url: string) => new Response(null,{status:429}));
    vi.stubGlobal("fetch", request);
    expect(await fetchRssNews("NVDA")).toEqual([]);
    expect(request.mock.calls.map(([url]) => new URL(url).hostname)).toEqual(["finance.yahoo.com","feeds.finance.yahoo.com"]);
    await fetchRssNews("NVDA");
    expect(request).toHaveBeenCalledTimes(4);
  });
});

it("skips undated and invalid entries without hiding a valid copy", async () => {
  const item = (date: string, link: string) =>
    `<item><title>Report</title><link>${link}</link>${date}</item>`;
  const good = "<pubDate>Mon, 10 Aug 2026 20:40:37 +0000</pubDate>";
  const url = "https://example.org/valid";
  const xml = item("",url) + item("<pubDate>unknown</pubDate>",url) +
    item(good,"javascript:void(0)") + item(good,url);
  vi.stubGlobal("fetch", vi.fn(async () => new Response(xml)));
  const events = await fetchRssNews("SPY");
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ date: "2026-08-10T20:40:37.000Z", sourceUrl:url });
});
