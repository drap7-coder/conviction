import Link from "next/link";
import type { PulseSector } from "@/app/api/market/pulse/route";
import { sectorBreadth } from "@/lib/market/sector-breadth";
import { companyDetailHref } from "@/lib/market/company-detail-href";
import { fmtPercent } from "@/lib/display/format";

export function SectorBreadth({sectors}: {sectors: PulseSector[]}) {
  const {ranked, up, down, flat, missing} = sectorBreadth(sectors);
  if (ranked.length < 2) return null;
  const max = Math.max(.01, ...ranked.map(row => Math.abs(row.move)));
  return <details className="sector-read">
    <summary>
      <span><strong>U.S. sectors</strong> · Regular session</span>
      <span className="breadth-track" aria-hidden="true">
        <i style={{flex:up}}/><i style={{flex:flat}}/><i style={{flex:down}}/>
      </span>
      <span>{up} up · {down} down{flat > 0 && ` · ${flat} flat`}{missing > 0 && ` · ${missing} unavailable`}</span>
      <b>Compare</b>
    </summary>
    <ol>{ranked.map(row =>
      <li key={row.ticker}>
        <Link href={companyDetailHref(row.ticker) ?? '/pulse'}>{row.name} · {row.ticker}</Link>
        <span aria-hidden="true"><i style={{
          width: Math.abs(row.move)/max*50+'%',
          left: 50 + Math.min(0,row.move)/max*50+'%',
          background: row.move < 0 ? '#ff9288' : '#73e1af',
        }}/></span>
        <strong>{fmtPercent(row.move,2)}</strong>
      </li>)}</ol>
  </details>;
}
