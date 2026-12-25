import { describe, expect, test } from "bun:test";
import { CityIndex, type Gazetteer } from "../src/features/location/infrastructure/gazetteer";
const data:Gazetteer={countries:{IN:["India","New Delhi","AS"],JP:["Japan","Tokyo","AS"],US:["United States","Washington","NA"]},regions:{"IN.19":"Karnataka","US.CA":"California"},cities:[
[1,"Bengaluru","Bengaluru",12.9716,77.5946,"IN","19",8400000,["Bangalore"]],
[2,"Tokyo","Tokyo",35.6895,139.6917,"JP","",9000000,["東京"]],
[3,"San Francisco","San Francisco",37.7749,-122.4194,"US","CA",880000,[]],
[4,"Washington","Washington",38.8951,-77.0364,"US","",700000,[]]]};
const idx=new CityIndex(data);
describe("local gazetteer",()=>{
 test("searches cities, aliases and country-qualified queries",()=>{
  expect(idx.search("Bengaluru")[0].city).toBe("Bengaluru");
  expect(idx.search("Bangalore India")[0].country).toBe("India");
  expect(idx.search("Tokyo Japan")[0].id).toBe("geonames:2");
  expect(idx.search("東京")[0].city).toBe("Tokyo");
  expect(idx.search("San Francisco, California")[0].id).toBe("geonames:3");
 });
 test("returns country capital for country search",()=>expect(idx.search("United States")[0].city).toBe("Washington"));
 test("validates manual coordinates",()=>{
  expect(idx.search("12.9716,77.5946")[0].lat).toBe(12.9716);
  expect(idx.search("91,181")).toEqual([]);
 });
 test("reverse lookup keeps exact center and handles remote water",()=>{
  const found=idx.reverse(35.69,139.69);expect(found.city).toBe("Tokyo");expect(found.lat).toBe(35.69);
  expect(idx.reverse(-40,-30).city).toBe("");
  expect(()=>idx.reverse(91,181)).toThrow();
 });
});
