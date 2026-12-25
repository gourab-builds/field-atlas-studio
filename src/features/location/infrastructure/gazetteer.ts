/* Local city search. Data: GeoNames (CC BY), condensed from cities1000,
 * countryInfo and admin1CodesASCII; see DATA-SOURCES.md. No remote lookup. */
import type { Location } from "../domain/types";
export type CityRow = [number,string,string,number,number,string,string,number,string[]];
export type Gazetteer = { countries: Record<string,[string,string,string]>; regions: Record<string,string>; cities: CityRow[] };
type IndexedCity = { row: CityRow; names: string[]; region: string; country: string; combined: string };
const continentNames: Record<string,string> = {AF:"Africa",AN:"Antarctica",AS:"Asia",EU:"Europe",NA:"North America",OC:"Oceania",SA:"South America"};
export const normalize = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase().replace(/[,\s]+/g," ").trim();
function coordinates(query: string): Location | null {
 const m=query.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,/]\s*(-?\d+(?:\.\d+)?)$/);
 if(!m) return null;
 const lat=Number(m[1]),lon=Number(m[2]);
 if(Math.abs(lat)>90||Math.abs(lon)>180)return null;
 const label=lat.toFixed(5)+", "+lon.toFixed(5);
 return {id:"coordinates:"+label,label,city:"",country:"",lat,lon};
}
export class CityIndex {
 private indexed: IndexedCity[];
 constructor(private data: Gazetteer) {
  this.indexed=data.cities.map(row=>{
   const country=data.countries[row[5]]?.[0]??row[5], region=data.regions[row[5]+"."+row[6]]??"";
   const names=[...new Set([row[1],row[2],...row[8]].map(normalize).filter(Boolean))];
   return {row,names,region,country,combined:normalize([row[1],row[2],...row[8],region,country,row[5]].join(" "))};
  });
 }
 private location(c:IndexedCity):Location{
  const [id,name,,lat,lon,code]=c.row;
  return {id:"geonames:"+id,label:[name,c.region,c.country].filter((x,i,a)=>x&&a.indexOf(x)===i).join(", "),city:name,country:c.country,countryCode:code,continent:continentNames[this.data.countries[code]?.[2]]??"",lat,lon};
 }
 search(query:string,limit=6):Location[]{
  const coords=coordinates(query);if(coords)return [coords];
  const q=normalize(query);if(q.length<2)return [];
  const tokens=q.split(" ");const candidates:{c:IndexedCity;score:number}[]=[];
  for(const c of this.indexed){
   if(!tokens.every(t=>c.combined.includes(t)))continue;
   let score=0;
   if([normalize(c.row[1]),normalize(c.row[2])].includes(q))score=1400;
   else if(c.names.includes(q))score=1120;
   else if([normalize(c.row[1]),normalize(c.row[2])].some(n=>n.startsWith(q)))score=1000;
   else if(c.names.some(n=>n.startsWith(q)))score=650;
   else if(c.names.some(n=>tokens[0]===n))score=820;
   else if(c.names.some(n=>n.startsWith(tokens[0])))score=600;
   else if(normalize(c.country)===q){
    const capital=this.data.countries[c.row[5]]?.[1]??"";
    score=c.names.includes(normalize(capital))?880:100;
   }else if(c.names.some(n=>n.includes(q)))score=450;
   else score=200;
   score+=Math.log10(c.row[7]+1)*12;
   candidates.push({c,score});
  }
  candidates.sort((a,b)=>b.score-a.score || b.c.row[7]-a.c.row[7]);
  return candidates.slice(0,Math.max(1,Math.min(20,limit))).map(({c})=>this.location(c));
 }
 reverse(lat:number,lon:number):Location{
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw new Error("Invalid coordinates");
  let best: IndexedCity|undefined,nearest=Infinity;
  const rad=Math.PI/180;
  for(const c of this.indexed){
   const dy=(c.row[3]-lat)*rad,dx=(((c.row[4]-lon+540)%360)-180)*rad;
   const a=Math.sin(dy/2)**2+Math.cos(lat*rad)*Math.cos(c.row[3]*rad)*Math.sin(dx/2)**2;
   if(a<nearest){nearest=a;best=c;}
  }
  // Don't label distant open water/remote areas as the nearest city.
  const distance=2*6371*Math.asin(Math.min(1,Math.sqrt(nearest)));
  const label=lat.toFixed(5)+", "+lon.toFixed(5);
  if(!best||distance>70)return {id:"coordinates:"+label,label,city:"",country:"",lat,lon};
  const found=this.location(best);return {...found,lat,lon};
 }
}
