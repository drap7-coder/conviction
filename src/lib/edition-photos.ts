import { unstable_cache } from 'next/cache';
import { extractOpenGraphImage } from './evidence/article-image';
import type { Dispatch } from './world-desk';

// Only inspect the head of links already accepted by the Current Events parser.
export function previewUrl(html: string, host: string) {
  const src = extractOpenGraphImage(html);
  const image = src && URL.parse(src);
  if (!image || image.protocol !== 'https:' || image.username || image.password || image.port) return;
  const allowed = [host, 'guim.co.uk', 'rferl.org', 'yit.co.il', 'bbci.co.uk', 'apnews.com', 'npr.org', 'reuters.com', 'cnn.com'];
  if (allowed.some(domain => image.hostname === domain || image.hostname.endsWith('.'+domain))) return image.href;
}

const photo = unstable_cache(async (url:string, host:string) => {
  const parsed = URL.parse(url);
  if (!parsed || parsed.protocol !== 'https:' || parsed.hostname.replace(/^www\./,'') !== host) return null;
  const res = await fetch(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(2300),
    headers:{'User-Agent':'IQBulls/1.0 (https://iqbulls.com/about)',Accept:'text/html'}});
  if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) return null;
  const reader = res.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let head = '';
  try {
    while (head.length < 160000 && !head.includes('</head>')) {
      const {value,done} = await reader.read();
      if (done) break;
      head += decoder.decode(value,{stream:true});
    }
  } finally { await reader.cancel(); }
  return previewUrl(head.split('</head>')[0],host) ?? null;
}, ['edition-photo-v1'], {revalidate:21600});

export async function withPhotos(rows:Dispatch[]) {
  const seen = new Set<string>();
  const images = await Promise.all(rows.slice(0,8).map(async row => {
    const {url,host} = row.sources[0];
    return photo(url,host).catch(()=>null);
  }));
  return rows.map((row,i) => {
    const image = images[i];
    if (!image || seen.has(image)) return row;
    seen.add(image);
    return {...row,image};
  });
}
