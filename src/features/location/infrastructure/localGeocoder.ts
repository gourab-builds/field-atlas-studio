import type { IGeocodePort } from "../domain/ports";
import type { Location } from "../domain/types";
type Pending={resolve:(value:any)=>void;reject:(e:Error)=>void};
export function createLocalGeocoder():IGeocodePort{
 let worker:Worker|null=null,sequence=0;
 const pending=new Map<number,Pending>();
 function call<T>(action:string,args:unknown[],signal?:AbortSignal):Promise<T>{
  if(signal?.aborted)return Promise.reject(new DOMException("Aborted","AbortError"));
  if(!worker){
   worker=new Worker(new URL("./gazetteer.worker.ts",import.meta.url),{type:"module"});
   worker.onmessage=e=>{
    const {id,value,error}=e.data;const callback=pending.get(id);if(!callback)return;
    pending.delete(id);error?callback.reject(Error(error)):callback.resolve(value);
   };
   worker.onerror=()=>{
    for(const p of pending.values())p.reject(Error("City index worker unavailable"));
    pending.clear();worker?.terminate();worker=null;
   };
  }
  const id=++sequence;
  return new Promise<T>((resolve,reject)=>{
   const abort=()=>{pending.delete(id);reject(new DOMException("Aborted","AbortError"));};
   const cleanup=()=>signal?.removeEventListener("abort",abort);
   pending.set(id,{resolve:v=>{cleanup();resolve(v)},reject:e=>{cleanup();reject(e)}});
   signal?.addEventListener("abort",abort,{once:true});
   worker!.postMessage({id,action,args});
  });
 }
 const searchLocations=(q:string,n=6,signal?:AbortSignal)=>call<Location[]>("search",[q,n],signal);
 const geocodeLocation=async(q:string)=>{const rows=await searchLocations(q,1);if(!rows.length)throw Error("No place found. Try a nearby city or enter latitude and longitude.");return rows[0]};
 const reverseGeocode=(lat:number,lon:number)=>call<Location>("reverse",[lat,lon]);
 return {searchLocations,geocodeLocation,reverseGeocode,geocodeCity:async(city,country)=>{const l=await geocodeLocation(city+", "+country);return {lat:l.lat,lon:l.lon,displayName:l.label}}};
}
