import { expect, test } from "bun:test";
import { resolveCanvasSize, resolvePixelCanvasSize } from "../src/features/poster/infrastructure/renderer/canvas";
test("pixel formats have exact dimensions including e-ink",()=>{
 for(const [w,h] of [[1080,1080],[1080,1920],[3840,2160],[480,800],[1290,2796],[2048,2732]]){
  const result=resolvePixelCanvasSize(w,h);expect(result.width).toBe(w);expect(result.height).toBe(h);expect(result.downscaleFactor).toBe(1);
 }
});
test("large print exports respect canvas safety caps and aspect ratio",()=>{
 const r=resolveCanvasSize(45/2.54,45/2.54);expect(r.width).toBe(r.height);expect(r.width).toBeLessThanOrEqual(4096);expect(r.width*r.height).toBeLessThanOrEqual(8500000+6000);expect(r.downscaleFactor).toBeLessThan(1);
});
