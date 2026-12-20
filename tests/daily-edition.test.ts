import { expect, it } from "vitest";
import { briefDayEvent } from "@/lib/product-analytics";
import { buildBrief, featuredReport, type HomeStory } from "@/components/home/briefing";
import { pickHomepageHeadline } from "@/lib/market/news-hero";
import type { MarketNarrativeTheme } from "@/lib/market/market-narratives";

it("only counts cohorts on the first, next and seventh UTC days", () => {
  expect([0,1,2,6,7,8].map(n => briefDayEvent(10,10+n))).toEqual([
    "brief_first_day","brief_day_1",null,null,"brief_day_7",null,
  ]);
});

it("requires the photo and link to belong to the same matching report", () => {
  const item = {id:"market",date:"2026-12-18",url:"https://example.com/report",imageUrl:"https://example.com/photo"} as HomeStory;
  const brief = buildBrief([], [{...item,url:null},{...item,imageUrl:null}], new Date());
  expect(featuredReport(brief)).toBeUndefined();
  const other = {...item,id:"other"};
  expect(featuredReport({...brief,stories:[other]})).toBe(other);
  expect(featuredReport({...brief,stories:[other,item]})).toBe(item);
});

it("does not restore a rejected sales headline when it is the only item", () => {
  const item = {title:"A no-brainer buy",url:"https://example.com/report"};
  expect(pickHomepageHeadline({headline:item,headlines:[item]} as MarketNarrativeTheme)).toBeNull();
});
