/**
 * Adapted from Vengeance UI Radial Glow Button by Ashutoshx7 (MIT).
 * Source: https://www.vengenceui.com/components/radial-glow-button
 * The original radial-gradient layers are reduced to a static gradient
 * animated by opacity/transform, keeping it compatible with this editor's CSP.
 * See public/licenses/VENGEANCE-UI.txt.
 */
import type { ButtonHTMLAttributes } from "react";

export function RadialGlowButton({ children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`studio-radial-glow ${className}`} {...props}>
      <span className="studio-radial-glow-bg" aria-hidden="true" />
      <span className="studio-radial-glow-label">{children}</span>
    </button>
  );
}
