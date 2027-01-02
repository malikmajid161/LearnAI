import {expect,it} from "vitest";
import {jawAt} from "../../../app/src/features/narrated-learning/jaw";
import tracks from "../../../app/src/features/narrated-learning/jaw.json";

it("aligns each jaw sample with the recording clock, and closes in silence",()=>{
 const ids=Object.keys(tracks);
 expect(ids.length).toBeGreaterThanOrEqual(564);
 for(const [key,values] of Object.entries(tracks)){
  expect(values,key).toMatch(/^[a-f0-9]+$/);
  const peak=values.indexOf("f");
  expect(peak,key).toBeGreaterThanOrEqual(0);
  expect(jawAt(key,(peak+.5)/25)).toBeCloseTo(1);
  expect(jawAt(key,values.length/25+1)).toBe(0);
 }
 expect(jawAt("unknown",1)).toBe(0);
});
