import { expect, it } from "vitest";
import { morningReport, morningStep } from "@/lib/morning";

const at = (day:number, hour = 9) => new Date(2026, 2, 7 + day, hour);

it("counts a visible start and real actions once a morning across daylight saving", () => {
  expect(morningStep(null,at(0,4),true)).toBeNull();
  expect(morningStep(null,at(0,12),true)).toBeNull();
  const start = morningStep(null,at(0,5),false)!;
  expect(start.events).toEqual(["morning_start"]);
  expect(morningStep(start.next,at(0),false)).toBeNull();
  const first = morningStep(start.next,at(0),true)!;
  expect(first.events).toEqual(["morning_action"]);
  expect(morningStep(first.next,at(0,11),true)).toBeNull();
  const second = morningStep(first.next,at(1),true)!;
  expect(second.events).toEqual(["morning_next"]);
  expect(morningStep(second.next,at(6),true)?.events).toEqual(["morning_three"]);
  expect(morningStep(second.next,at(7),true)).toBeNull();
});

it("allows a fast first click and nonconsecutive mornings without counting passive revisits", () => {
  const first = morningStep(null,at(0),true)!;
  expect(first.events).toEqual(["morning_start","morning_action"]);
  expect(morningStep(first.next,at(1),false)).toBeNull();
  const second = morningStep(first.next,at(3),true)!;
  expect(second.events).toEqual([]);
  const third = morningStep(second.next,at(4),true)!;
  expect(third.events).toEqual(["morning_three"]);
  expect(morningStep(third.next,at(5),true)?.events).toEqual([]);
});

it("weights completed cohorts by starts and distinguishes no data from zero", () => {
  const rows = [
    {date:"2026-03-01",event:"morning_start",count:"80"},
    {date:"2026-03-02",event:"morning_start",count:"20"},
    {date:"2026-03-02",event:"morning_three",count:"10"},
    {date:"2026-03-03",event:"morning_start",count:"400"},
  ];
  expect(morningReport(rows,Date.parse("2026-03-08")).threeMorningsPct).toBeNull();
  expect(morningReport(rows,Date.parse("2026-03-10"))).toMatchObject({
    matureStarts:100, threeMorningsPct:10, nextDayPct:0,
  });
});
