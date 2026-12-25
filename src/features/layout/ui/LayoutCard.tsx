import { useTranslation } from "react-i18next";
import type { Layout } from "../domain/types";
import { formatLayoutDimensions } from "../infrastructure/layoutRepository";
import type { CSSProperties } from "react";

interface LayoutCardProps {
  layoutOption: Layout | null;
  onClick?: () => void;
  isSelected?: boolean;
}

export default function LayoutCard({
  layoutOption,
  onClick,
  isSelected = false,
}: LayoutCardProps) {
  const { t } = useTranslation();
  if (!layoutOption) {
    return null;
  }
  const className = ["layout-card", isSelected ? "is-selected" : ""]
    .filter(Boolean)
    .join(" ");
  const ratio = Math.max(0.04, Math.min(25, layoutOption.width / Math.max(0.01, layoutOption.height)));
  const thumbHeight = Math.min(55, 76 / ratio);
  const thumbnailStyle = { "--sheet-width": `${thumbHeight * ratio}px`, "--sheet-height": `${thumbHeight}px` } as CSSProperties;
  const sizeText = formatLayoutDimensions(layoutOption);

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-pressed={isSelected}
    >
      <span className="inspector-layout-preview" role="img" aria-label={t("layout.card.ratioSymbolAlt", { name: layoutOption.name })} style={thumbnailStyle}><span className="inspector-layout-paper"><i /><i /><i /></span></span>
      <div className="layout-card-copy">
        <p className="layout-card-name">{layoutOption.name}</p>
        <p className="layout-card-meta">{sizeText}</p>
      </div>
    </button>
  );
}
