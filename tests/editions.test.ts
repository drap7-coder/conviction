import { expect, it } from 'vitest';
import { timeline } from '../src/lib/news-timeline';
import { previewUrl } from '../src/lib/edition-photos';

it('orders editions by publication date and keeps the newest matching title or link', () => {
  const day = '2026-12-19';
  const url = 'https://example.com/story';
  const headline = {title:'Markets',url,date:day+'T09:00:00Z'};
  const entries = timeline(
    [{day,topic:'Science',text:'Launch',page:'wiki',sources:[{host:'example.com',url:url+'1'}]}],
    {items:[{title:'Update',url:url+'2',source:'SEC',date:Date.parse(day+'T12:00:00Z')}],missing:[]},
    [{label:'Finance',headline,headlines:[
      {...headline,title:'Same URL'}, {...headline,title:' markets ',url:url+'3'},
      {...headline,title:'Bad date',date:'unknown',url:url+'4'},
    ]}],
  );
  expect(entries.map(e=>e.title)).toEqual(['Update','Markets','Launch']);
});

it('accepts a publisher image and rejects insecure or lookalike origins', () => {
  const preview = (src:string) => previewUrl('<meta property="og:image" content="'+src+'">','example.com');
  expect(preview('https://img.example.com/a.jpg')).toBe('https://img.example.com/a.jpg');
  expect(preview('http://example.com/a.jpg')).toBeUndefined();
  expect(preview('https://otherexample.com/a.jpg')).toBeUndefined();
  expect(preview('https://example.com.bad.org/a.jpg')).toBeUndefined();
});

import { mixByDay } from "../src/lib/news-timeline";
it("includes world listings within their UTC day and preserves timed article order", () => {
  const day = Date.parse("2026-12-12");
  const article = {title:"Title",url:"https://example.com",source:"Publisher",type:"Finance" as const};
  const feed = mixByDay([3,2,1,0,-1].map(n=>({...article,date:day+n,type:n===0?"World":"Finance"})));
  expect(feed.map(item=>item.date-day)).toEqual([3,2,0,1,-1]);
});
