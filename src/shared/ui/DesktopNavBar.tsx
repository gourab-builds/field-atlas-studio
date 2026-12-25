import { useEffect, useRef, useState, type PointerEvent, type FocusEvent } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import {
  LocationIcon,
  ThemeIcon,
  LayoutIcon,
  LayersIcon,
  MarkersIcon,
  RouteIcon,
  StyleIcon,
  TextIcon,
  ColorIcon,
  EffectsIcon,
  NewsIcon,
  SettingsIcon,
} from "./NavigationIcons";
import type { MobileTab } from "./MobileNavBar";
import NavTab from "./NavTab";

const tabs: {
  id: MobileTab;
  labelKey: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "theme", labelKey: "shell.nav.theme", Icon: ThemeIcon },
  { id: "effects", labelKey: "shell.nav.effects", Icon: EffectsIcon },
  { id: "layout", labelKey: "shell.nav.layout", Icon: LayoutIcon },
  { id: "text", labelKey: "shell.nav.text", Icon: TextIcon },
  { id: "style", labelKey: "shell.nav.style", Icon: StyleIcon },
  { id: "color", labelKey: "shell.nav.color", Icon: ColorIcon },
  { id: "layers", labelKey: "shell.nav.layers", Icon: LayersIcon },
  { id: "markers", labelKey: "shell.nav.markers", Icon: MarkersIcon },
  { id: "routes", labelKey: "shell.nav.routes", Icon: RouteIcon },
];

interface DesktopNavBarProps {
  activeTab: MobileTab;
  panelOpen: boolean;
  onTabChange: (tab: MobileTab) => void;
  isLocationVisible: boolean;
  onLocationToggle: () => void;
  /** The dot marks release notes not yet opened. */
  hasUnreadNews: boolean;
  onNewsOpen: () => void;
  /** New features per tab (tab id → count), shown as a dot with the number. */
  tabDots?: Record<string, number>;
}

export default function DesktopNavBar({
  activeTab,
  panelOpen,
  onTabChange,
  isLocationVisible,
  onLocationToggle,
  hasUnreadNews,
  onNewsOpen,
  tabDots = {},
}: DesktopNavBarProps) {
  const { t } = useTranslation();
  // Adapted from Vengeance UI Spotlight Navbar (MIT), using a single CSS
  // transform instead of a motion library or per-pointer React renders.
  const navRef = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [tip, setTip] = useState<{ label: string; x: number; y: number } | null>(null);
  const moveSpotlight = (button: HTMLElement) => {
    const nav = navRef.current;
    if (!nav) return;
    const rect = button.getBoundingClientRect(), bounds = nav.getBoundingClientRect();
    nav.style.setProperty("--studio-spotlight-y", `${rect.top - bounds.top + nav.scrollTop + rect.height / 2}px`);
  };
  const hideTooltip = () => { window.clearTimeout(timer.current); setTip(null); };
  const showTooltip = (target: EventTarget | null, immediate = false) => {
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLElement>("button[data-tooltip]");
    if (!button || !navRef.current?.contains(button)) return;
    moveSpotlight(button);
    window.clearTimeout(timer.current);
    const rect = button.getBoundingClientRect();
    const next = { label: button.dataset.tooltip ?? "", x: rect.right + 10, y: rect.top + rect.height / 2 };
    if (immediate) setTip(next);
    else timer.current = window.setTimeout(() => setTip(next), 95);
  };
  const resetSpotlight = () => {
    hideTooltip();
    const active = navRef.current?.querySelector<HTMLElement>('button[aria-current="page"]');
    if (active) moveSpotlight(active);
  };
  useEffect(() => {
    const active = navRef.current?.querySelector<HTMLElement>('button[aria-current="page"]');
    if (active) moveSpotlight(active);
  }, [activeTab, panelOpen]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!tip) return;
    const clear = () => setTip(null);
    window.addEventListener("resize", clear);
    return () => window.removeEventListener("resize", clear);
  }, [tip]);

  const locationToggleLabel = isLocationVisible
    ? t("shell.nav.hideLocation")
    : t("shell.nav.showLocation");
  return (
    <nav ref={navRef} className="desktop-nav-bar studio-spotlight-nav" aria-label={t("shell.nav.sections")}
      onPointerOver={(event: PointerEvent<HTMLElement>) => { if (event.pointerType === "mouse") showTooltip(event.target); }}
      onPointerLeave={resetSpotlight} onScroll={hideTooltip}
      onFocus={(event: FocusEvent<HTMLElement>) => { if (event.target.matches(":focus-visible")) showTooltip(event.target, true); }}
      onClick={hideTooltip}
      onBlur={(event: FocusEvent<HTMLElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) hideTooltip(); }}
      onKeyDown={(event) => { if (event.key === "Escape") hideTooltip(); }}
    >
      <span className="studio-nav-light" aria-hidden="true" />
      <NavTab
        variant="desktop"
        label={t("shell.nav.location")}
        actionLabel={locationToggleLabel}
        Icon={LocationIcon}
        isActive={isLocationVisible}
        ariaPressed={isLocationVisible}
        dot={tabDots.location}
        onClick={onLocationToggle}
      />

      {tabs.map(({ id, labelKey, Icon }) => {
        const isActive = panelOpen && activeTab === id;
        return (
          <NavTab
            key={id}
            variant="desktop"
            label={t(labelKey)}
            Icon={Icon}
            isActive={isActive}
            ariaCurrent={isActive ? "page" : undefined}
            dot={tabDots[id]}
            onClick={() => onTabChange(id)}
          />
        );
      })}

      <NavTab
        variant="desktop"
        className="desktop-nav-tab--news"
        label={t("shell.nav.news")}
        Icon={NewsIcon}
        dot={hasUnreadNews}
        onClick={onNewsOpen}
      />

      <NavTab
        variant="desktop"
        className="desktop-nav-tab--settings"
        label={t("shell.nav.settings")}
        Icon={SettingsIcon}
        isActive={panelOpen && activeTab === "settings"}
        ariaCurrent={panelOpen && activeTab === "settings" ? "page" : undefined}
        dot={tabDots.settings}
        onClick={() => onTabChange("settings")}
      />
      {tip && createPortal(<span className="studio-nav-tooltip" aria-hidden="true" style={{ left: tip.x, top: tip.y }}><span>{tip.label}</span></span>, document.body)}
    </nav>
  );
}
