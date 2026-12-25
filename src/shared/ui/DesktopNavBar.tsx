import { useEffect, useRef, type PointerEvent, type FocusEvent } from "react";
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
  // A single hover plate and tooltip, updated only when the actual button
  // changes. Do not queue timers or React renders while traversing the rail.
  const navRef = useRef<HTMLElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const tipTextRef = useRef<HTMLSpanElement>(null);
  const hoveredRef = useRef<HTMLElement | null>(null);

  const moveSpotlight = (button: HTMLElement) => {
    const nav = navRef.current;
    if (!nav) return;
    const rect = button.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    const y = rect.top - bounds.top + nav.scrollTop;
    nav.style.setProperty("--studio-spotlight-y", `${y + rect.height / 2}px`);
    nav.style.setProperty("--studio-hover-y", `${y}px`);
    nav.style.setProperty("--studio-hover-height", `${rect.height}px`);
  };

  const hideTooltip = () => {
    tipRef.current?.removeAttribute("data-visible");
  };

  const clearHover = () => {
    hoveredRef.current = null;
    navRef.current?.removeAttribute("data-hovering");
    hideTooltip();
  };

  const showTooltip = (target: EventTarget | null, fromKeyboard = false) => {
    const nav = navRef.current;
    const button = target instanceof Element ? target.closest<HTMLElement>("button[data-tooltip]") : null;
    if (!nav || !button || !nav.contains(button)) {
      clearHover();
      return;
    }
    if (!fromKeyboard && hoveredRef.current === button) return;
    hoveredRef.current = button;
    moveSpotlight(button);
    nav.setAttribute("data-hovering", "true");
    const rect = button.getBoundingClientRect();
    const tip = tipRef.current;
    const label = tipTextRef.current;
    if (tip && label) {
      label.textContent = button.dataset.tooltip ?? "";
      // Position and text update together, immediately, so fast movement
      // cannot leave the previous item's label beside the new item.
      tip.style.left = `${rect.right + 10}px`;
      tip.style.top = `${rect.top + rect.height / 2}px`;
      tip.setAttribute("data-visible", "true");
    }
  };

  const resetSpotlight = () => {
    clearHover();
    const active = navRef.current?.querySelector<HTMLElement>('button[aria-current="page"]');
    if (active) moveSpotlight(active);
  };
  useEffect(() => {
    if (hoveredRef.current) return;
    const active = navRef.current?.querySelector<HTMLElement>('button[aria-current="page"]');
    if (active) moveSpotlight(active);
  }, [activeTab, panelOpen]);
  useEffect(() => {
    window.addEventListener("resize", resetSpotlight);
    window.addEventListener("blur", resetSpotlight);
    return () => {
      window.removeEventListener("resize", resetSpotlight);
      window.removeEventListener("blur", resetSpotlight);
    };
  }, []);

  const locationToggleLabel = isLocationVisible
    ? t("shell.nav.hideLocation")
    : t("shell.nav.showLocation");
  return (
    <nav ref={navRef} className="desktop-nav-bar studio-spotlight-nav" aria-label={t("shell.nav.sections")}
      onPointerMove={(event: PointerEvent<HTMLElement>) => { if (event.pointerType === "mouse") showTooltip(event.target); }}
      onPointerOver={(event: PointerEvent<HTMLElement>) => { if (event.pointerType === "mouse") showTooltip(event.target); }}
      onPointerLeave={resetSpotlight} onScroll={resetSpotlight}
      onFocus={(event: FocusEvent<HTMLElement>) => { if (event.target.matches(":focus-visible")) showTooltip(event.target, true); }}
      onClick={hideTooltip}
      onBlur={(event: FocusEvent<HTMLElement>) => { if (!event.currentTarget.contains(event.relatedTarget)) resetSpotlight(); }}
      onKeyDown={(event) => { if (event.key === "Escape") hideTooltip(); }}
    >
      <span className="studio-nav-light" aria-hidden="true" />
      <span className="studio-nav-hover-plate" aria-hidden="true" />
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
      {createPortal(<span ref={tipRef} className="studio-nav-tooltip" aria-hidden="true"><span ref={tipTextRef} /></span>, document.body)}
    </nav>
  );
}
