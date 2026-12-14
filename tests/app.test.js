import { test, expect } from "vitest";
import { CONTROLS } from "../src/data/controls";
import { computeSprsScore, getWeight, SPRS_MIN } from "../src/data/sprsWeights";
import { parseImportedReport, csvEscape } from "../src/lib/exportReport";

const ids = CONTROLS.map((c) => c.id);
const all = Object.fromEntries(ids.map((i) => [i, "Compliant"]));
const score = (o, notes) => computeSprsScore({ ...all, ...o }, ids, notes);

test("data and score bounds", () => {
  expect(new Set(ids).size).toBe(110);
  expect([5, 3, 1].map((w) => ids.filter((i) => getWeight(i) === w).length)).toEqual([44, 14, 51]);
  expect(computeSprsScore({}, ids).score).toBe(SPRS_MIN);
});
test("control text changes are deliberate", () => {
  expect(CONTROLS.map((c) => `${c.id} ${c.nistText}`)).toMatchSnapshot();
});
test("partial credit and N/A", () => {
  expect(score({ "3.5.3": "In Progress" }).score).toBe(105);
  expect(score({ "3.5.3": "Partially Implemented" }).score).toBe(107);
  expect(score({ "3.1.18": "Not Applicable" }).score).toBe(105);
  expect(score({ "3.1.18": "Not Applicable" }, { "3.1.18": "No mobile devices" }).score).toBe(110);
});
test("POA&M eligibility", () => {
  expect(score({ "3.1.3": "In Progress" }).conditionalEligible).toBe(true);
  expect(score({ "3.13.11": "Partially Implemented" }).conditionalEligible).toBe(true);
  for (const id of ["3.1.1", "3.1.20", "3.12.4"]) {
    expect(score({ [id]: "In Progress" }).conditionalEligible).toBe(false);
  }
});
test("import and CSV safety", () => {
  expect(parseImportedReport('{"3.1.1":"Compliant","9.9.9":"Compliant"}').dropped).toBe(1);
  expect(csvEscape("=1+1")).toBe("'=1+1");
});
