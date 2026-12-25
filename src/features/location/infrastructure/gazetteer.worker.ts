import { CityIndex, type Gazetteer } from "./gazetteer";
let indexPromise: Promise<CityIndex>|null=null;
const index=()=>indexPromise??=(async()=>{
 const res=await fetch("/data/cities.json.gz");if(!res.ok)throw Error("Local city index unavailable");
 const bytes=new Uint8Array(await res.arrayBuffer());
 // The static host may already have decompressed the response.
 const raw=bytes[0]===31&&bytes[1]===139
   ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text()
   : new TextDecoder().decode(bytes);
 return new CityIndex(JSON.parse(raw) as Gazetteer);
})().catch(e=>{indexPromise=null;throw e;});
self.addEventListener("message",async(e:MessageEvent)=>{
 const {id,action,args}=e.data;
 try{
  const gaz=await index();
  const value=action==="search"?gaz.search(args[0],args[1]):gaz.reverse(args[0],args[1]);
  self.postMessage({id,value});
 }catch(e){self.postMessage({id,error:String(e)});}
});
