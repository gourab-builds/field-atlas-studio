import { MAX_PIXELS, MAX_SIDE, OUTPUT_DPI } from "./constants";
import type { CanvasSize } from "../../domain/types";

export function resolveCanvasSize(
  widthInches: number,
  heightInches: number,
): CanvasSize {
  const requestedWidth = Math.max(600, Math.round(widthInches * OUTPUT_DPI));
  const requestedHeight = Math.max(600, Math.round(heightInches * OUTPUT_DPI));
  return resolvePixelCanvasSize(requestedWidth, requestedHeight);
}

/** Pixel presets are literal pixel dimensions, not an implied print size. */
export function resolvePixelCanvasSize(pixelWidth:number,pixelHeight:number):CanvasSize {
  const requestedWidth=Math.max(1,Math.round(pixelWidth));
  const requestedHeight=Math.max(1,Math.round(pixelHeight));
  const totalPixels = requestedWidth * requestedHeight;

  const areaFactor =
    totalPixels > MAX_PIXELS ? Math.sqrt(MAX_PIXELS / totalPixels) : 1;
  const sideFactor =
    Math.max(requestedWidth, requestedHeight) > MAX_SIDE
      ? MAX_SIDE / Math.max(requestedWidth, requestedHeight)
      : 1;

  const factor = Math.min(areaFactor, sideFactor, 1);
  const width = Math.max(1, Math.round(requestedWidth * factor));
  const height = Math.max(1, Math.round(requestedHeight * factor));

  return {
    width,
    height,
    requestedWidth,
    requestedHeight,
    downscaleFactor: factor,
  };
}
