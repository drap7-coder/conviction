import { describe, expect, it } from "vitest";
import {
  getExtendedSessionQuote,
  getLivePrice,
  easternSessionCacheKey,
  type LiveQuoteInput,
} from "@/lib/market/live-quote";

function quote(overrides: Partial<LiveQuoteInput>): LiveQuoteInput {
  return {
    marketState: "REGULAR",
    price: 100,
    change: 4,
    changePercent: 4.17,
    preMarketPrice: null,
    preMarketChange: null,
    preMarketChangePercent: null,
    postMarketPrice: null,
    postMarketChange: null,
    postMarketChangePercent: null,
    ...overrides,
  };
}

describe("getLivePrice", () => {
  it("partitions cached payloads when the ET session changes", () => {
    expect(easternSessionCacheKey(new Date("2026-09-08T07:59:00Z"))).toContain("closed");
    expect(easternSessionCacheKey(new Date("2026-09-08T08:01:00Z"))).toContain("pre_market");
  });
  it("calculates the after-hours move from the regular close", () => {
    const live = getLivePrice(quote({
      marketState: "POST",
      postMarketPrice: 101,
      postMarketChange: 4,
      postMarketChangePercent: 4.17,
    }), new Date("2026-07-23T22:00:00Z"));

    expect(live.label).toBe("After Hours");
    expect(live.change).toBeCloseTo(1);
    expect(live.changePercent).toBeCloseTo(1);
  });

  it("calculates the pre-market move from the prior regular close", () => {
    const live = getLivePrice(quote({
      marketState: "PRE",
      preMarketPrice: 98,
      preMarketChange: 4,
      preMarketChangePercent: 4.17,
    }), new Date("2026-07-23T12:00:00Z"));

    expect(live.label).toBe("Pre-Market");
    expect(live.change).toBeCloseTo(-2);
    expect(live.changePercent).toBeCloseTo(-2);
  });

  it("ignores a stale PRE state during the regular session", () => {
    const live = getLivePrice(quote({
      marketState: "PRE",
      price: 101,
      change: 1,
      changePercent: 1,
      preMarketPrice: 98,
    }), new Date("2026-07-23T15:00:00Z"));

    expect(live.label).toBeNull();
    expect(live.session).toBe("regular");
    expect(live.price).toBe(101);
  });
  it.each(["2026-08-28T01:30:00Z", "2026-08-31T00:30:00Z", "2026-08-31T05:00:00Z"])(
    "uses the regular close outside exchange hours at %s", iso => {
      const q = quote({marketState:"POST", postMarketPrice:105});
      expect(getLivePrice(q,new Date(iso))).toMatchObject({price:100, label:null, session:"closed"});
      expect(getExtendedSessionQuote(q,new Date(iso)).price).toBeNull();
    });
  it("rejects previous-session prints, closed exchanges and untimed provider quotes", () => {
    const now = new Date("2026-07-23T22:00:00Z");
    for (const q of [quote({marketState:"CLOSED", postMarketPrice:101}),
      quote({marketState:"POST",postMarketPrice:101,extendedAsOf:null}),
      quote({marketState:"POST",postMarketPrice:101,extendedAsOf:"2026-07-22T21:00:00Z"})])
      expect(getLivePrice(q,now).price).toBe(100);
    expect(getLivePrice(quote({marketState:"PRE",preMarketPrice:99,extendedAsOf:"2026-07-23T11:55:00Z"}),
      new Date("2026-07-23T12:00:00Z")).price).toBe(99);
  });
  it("falls back to the regular close on the weekend when there is no post print", () => {
    const live = getLivePrice(quote({
      marketState: "CLOSED",
      price: 201.86,
      change: 2.09,
      changePercent: 1.05,
      postMarketPrice: null,
    }), new Date("2026-08-31T00:30:00Z")); // Sun 8:30pm ET

    expect(live.label).toBeNull();
    expect(live.session).toBe("closed");
    expect(live.price).toBe(201.86);
    expect(live.change).toBeCloseTo(2.09);
  });
});

describe("getExtendedSessionQuote", () => {
  it("keeps the Pre-Market window open with No trades when Yahoo has no print", () => {
    const extended = getExtendedSessionQuote(quote({
      marketState: "PRE",
      preMarketPrice: null,
    }), new Date("2026-07-23T12:00:00Z"));

    expect(extended.sessionLabel).toBe("Pre-Market");
    expect(extended.price).toBeNull();
    expect(extended.noTrades).toBe(true);
  });

  it("returns pre-market price and move vs the regular close", () => {
    const extended = getExtendedSessionQuote(quote({
      marketState: "PRE",
      price: 100,
      preMarketPrice: 101.5,
    }), new Date("2026-07-23T12:00:00Z"));

    expect(extended.sessionLabel).toBe("Pre-Market");
    expect(extended.price).toBe(101.5);
    expect(extended.change).toBeCloseTo(1.5);
    expect(extended.changePercent).toBeCloseTo(1.5);
    expect(extended.noTrades).toBe(false);
  });

  it("stays quiet during regular hours even if pre fields linger", () => {
    const extended = getExtendedSessionQuote(quote({
      marketState: "REGULAR",
      preMarketPrice: 99,
    }), new Date("2026-07-23T15:00:00Z"));

    expect(extended.sessionLabel).toBeNull();
    expect(extended.noTrades).toBe(false);
  });

  it("stays quiet on the weekend when there is no post print", () => {
    const extended = getExtendedSessionQuote(quote({
      marketState: "CLOSED",
      postMarketPrice: null,
    }), new Date("2026-08-31T00:30:00Z"));

    expect(extended.sessionLabel).toBeNull();
    expect(extended.noTrades).toBe(false);
  });
});
