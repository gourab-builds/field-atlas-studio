import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePosterContext } from "@/features/poster/ui/PosterContext";
import {
  MAX_MARKER_SIZE,
  MIN_MARKER_SIZE,
} from "@/features/markers/domain/constants";
import GeneralHeader from "@/shared/ui/GeneralHeader";
import DesktopNavBar from "@/shared/ui/DesktopNavBar";
import FooterNote from "@/shared/ui/FooterNote";
import AnalyticsConsent from "@/shared/ui/AnalyticsConsent";
import PreviewPanel from "@/features/poster/ui/PreviewPanel";
import MobileNavBar, { type MobileTab } from "@/shared/ui/MobileNavBar";
import {
  markTabHintsSeen as markHintsSeen,
  useTabHintCounts,
} from "@/features/hints/application/useFeatureHints";
import {
  markCampaignsSeenInTab,
  useUnseenCampaignCount,
} from "@/features/campaigns/application/useCampaignSwitch";

/** Opening a tab marks its new features (and, for Effects, campaigns) seen. */
function markTabHintsSeen(tab: MobileTab): void {
  markHintsSeen(tab);
  if (tab === "effects") markCampaignsSeenInTab();
}
import {
  OPEN_PANEL_TAB_EVENT,
  type OpenPanelTabDetail,
} from "@/shared/ui/openPanelTab";
import InstallPrompt from "@/features/install/ui/InstallPrompt";
import { useSwipeDown } from "@/shared/hooks/useSwipeDown";
import StartupLocationModal from "@/features/location/ui/StartupLocationModal";
import { loadAds } from "@/core/services";
import { CheckIcon, CloseIcon } from "@/shared/ui/Icons";
import SupportModal from "@/features/export/ui/SupportModal";
import {
  SUPPORT_PROMPT_EVENT,
  type SupportPromptState,
} from "@/features/export/application/useExport";
import { useSessionAnalytics } from "@/features/export/application/useSessionAnalytics";
import { useNews, type NewsOpenSource } from "@/features/updates/application/useNews";
import MobileNewsButton from "@/features/updates/ui/MobileNewsButton";
import {
  LEGAL_DOC_EVENT,
  type LegalDocDetail,
  type LegalDocType,
} from "@/features/legal/application/legalDoc";

const AboutModal = lazy(() => import("@/shared/ui/AboutModal"));
const LegalModal = lazy(() => import("@/features/legal/ui/LegalModal"));
const SettingsPanel = lazy(() => import("@/features/poster/ui/SettingsPanel"));
const NewsModal = lazy(() => import("@/features/updates/ui/NewsModal"));
const ExportFab = lazy(() => import("@/features/export/ui/ExportFab"));
const DesktopLocationBar = lazy(() => import("@/shared/ui/DesktopLocationBar"));

function SettingsDrawer({
  mobileTab,
  onClose,
}: {
  mobileTab: MobileTab;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const { sheetRef, handleRef, handleProps } = useSwipeDown(onClose, 80, {
    onExpand: () => setIsExpanded(true),
  });

  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if(e.key === "Escape") onClose(); };
    window.addEventListener("keydown",escape); return () => window.removeEventListener("keydown",escape);
  }, [onClose]);
  return (
    <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label={t("shell.nav.settings")}>
      <div
        className="mobile-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`mobile-drawer-sheet${isExpanded ? " is-expanded" : ""}`}
        ref={sheetRef}
        data-mobile-tab={mobileTab}
      >
        <div
          className="mobile-drawer-handle"
          ref={handleRef}
          aria-hidden="true"
          {...handleProps}
        />
        <button className="atlas-drawer-close" type="button" aria-label={t("shell.common.close")} onClick={onClose}><CloseIcon /></button>
        <div className="inspector-mobile-heading"><span>{t("shell.nav.sections")}</span><h2>{t(`shell.nav.${mobileTab}`)}</h2></div>
        <div className="mobile-drawer-content">
          <SettingsPanel mobileTab={mobileTab} activeTab={mobileTab} />
        </div>
      </div>
    </div>
  );
}

export default function AppShell() {
  const { t } = useTranslation();
  const { state, dispatch } = usePosterContext();

  // Fire once-per-session analytics on load (app_open).
  useSessionAnalytics();
  const { isMarkerEditorActive } = state;
  const activeMarker =
    state.activeMarkerId !== null
      ? state.markers.find((marker) => marker.id === state.activeMarkerId) ?? null
      : null;

  // Mobile state
  const [mobileTab, setMobileTab] = useState<MobileTab>("theme");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileLocationRowVisible, setMobileLocationRowVisible] =
    useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 768px), (hover: none) and (pointer: coarse)").matches,
  );

  // Desktop state
  const [desktopTab, setDesktopTab] = useState<MobileTab>("theme");
  const desktopInspectorRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const inspector = desktopInspectorRef.current;
    if (inspector) inspector.scrollTop = 0;
  }, [desktopTab]);
  const [desktopPanelOpen, setDesktopPanelOpen] = useState(false);
  const previousPosterRect = useRef<DOMRect | null>(null);
  const posterMotion = useRef<Animation | null>(null);
  const changeDesktopPanelOpen = useCallback((open: boolean) => {
    const frame = document.querySelector<HTMLElement>(".app-shell > .preview-panel .poster-frame");
    previousPosterRect.current = frame?.getBoundingClientRect() ?? null;
    setDesktopPanelOpen(open);
  }, []);
  // FLIP: the MapLibre canvas changes layout only once, then moves with a
  // compositor transform instead of resizing/repainting on every frame.
  useLayoutEffect(() => {
    const before = previousPosterRect.current;
    previousPosterRect.current = null;
    if (!before || !window.matchMedia("(min-width: 769px) and (hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = document.querySelector<HTMLElement>(".app-shell > .preview-panel .poster-frame");
    if (!frame || !frame.animate) return;
    posterMotion.current?.cancel();
    const after = frame.getBoundingClientRect();
    if (after.width < 1 || after.height < 1) return;
    const dx = before.left + before.width/2 - after.left - after.width/2;
    const dy = before.top + before.height/2 - after.top - after.height/2;
    const sx = before.width/after.width, sy = before.height/after.height;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx-1) < .01 && Math.abs(sy-1) < .01) return;
    posterMotion.current = frame.animate([
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})` },
      { transform: "translate3d(0,0,0) scale(1,1)" }
    ], { duration: 230, easing: "cubic-bezier(.22,.72,.17,1)" });
  }, [desktopPanelOpen]);
  useEffect(() => () => posterMotion.current?.cancel(), []);
  const [desktopLocationRowVisible, setDesktopLocationRowVisible] =
    useState(true);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [supportPrompt, setSupportPrompt] = useState<SupportPromptState | null>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const news = useNews();
  // New features per nav tab; opening a tab marks them seen.
  const hintDots = useTabHintCounts();
  // A campaign inside its dates is new on the Effects tab until it is opened.
  const unseenCampaigns = useUnseenCampaignCount();
  const tabDots =
    unseenCampaigns > 0
      ? { ...hintDots, effects: (hintDots.effects ?? 0) + unseenCampaigns }
      : hintDots;
  const [newsOpen, setNewsOpen] = useState(false);
  const openNews = async (source: NewsOpenSource) => {
    setAboutOpen(false);
    if (await news.open(source)) setNewsOpen(true);
  };

  useEffect(() => {
    const handler = (e: Event) => {
      setSupportPrompt((e as CustomEvent<SupportPromptState>).detail);
    };
    window.addEventListener(SUPPORT_PROMPT_EVENT, handler);
    return () => window.removeEventListener(SUPPORT_PROMPT_EVENT, handler);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const { tab } = (e as CustomEvent<OpenPanelTabDetail>).detail;
      setDesktopTab(tab);
      changeDesktopPanelOpen(true);
      setMobileTab(tab);
    };
    window.addEventListener(OPEN_PANEL_TAB_EVENT, handler);
    return () => window.removeEventListener(OPEN_PANEL_TAB_EVENT, handler);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      setLegalDoc((e as CustomEvent<LegalDocDetail>).detail.doc);
    };
    window.addEventListener(LEGAL_DOC_EVENT, handler);
    return () => window.removeEventListener(LEGAL_DOC_EVENT, handler);
  }, []);

  useEffect(() => {
    const preload = () => {
      void import("@/features/poster/ui/SettingsPanel");
      void import("@/shared/ui/DesktopLocationBar");
      void import("@/features/export/ui/ExportFab");
    };

    if ("requestIdleCallback" in window) {
      // Optional inspector prefetch must not interrupt a busy first map render.
      const idleId = window.requestIdleCallback(preload);
      return () => window.cancelIdleCallback(idleId);
    }

    const timer = setTimeout(preload, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia(
      "(max-width: 768px), (hover: none) and (pointer: coarse)",
    );
    const syncViewport = () => {
      setIsMobileViewport(mediaQuery.matches);
      if (!mediaQuery.matches) setMobileDrawerOpen(false);
    };
    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);

    return () => mediaQuery.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    if (!mobileDrawerOpen || !isMobileViewport) {
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverscroll = document.body.style.overscrollBehavior;
    const previousHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    document.documentElement.style.overscrollBehavior = "none";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overscrollBehavior = previousBodyOverscroll;
      document.documentElement.style.overscrollBehavior = previousHtmlOverscroll;
    };
  }, [mobileDrawerOpen, isMobileViewport]);

  const handleMobileTabChange = (tab: MobileTab) => {
    if (tab === "location") {
      setMobileLocationRowVisible((isVisible) => !isVisible);
      setMobileDrawerOpen(false);
      return;
    }

    if (tab === mobileTab && mobileDrawerOpen) {
      setMobileDrawerOpen(false);
    } else {
      setMobileTab(tab);
      setMobileDrawerOpen(true);
      markTabHintsSeen(tab);
    }
  };

  const handleDesktopTabChange = (tab: MobileTab) => {
    if (tab === desktopTab && desktopPanelOpen) {
      changeDesktopPanelOpen(false);
    } else {
      setDesktopTab(tab);
      changeDesktopPanelOpen(true);
      markTabHintsSeen(tab);
    }
  };

  const handleMobileMarkerSizeChange = useCallback(
    (nextSize: number) => {
      if (!activeMarker) {
        return;
      }
      const clampedSize = Math.max(
        MIN_MARKER_SIZE,
        Math.min(MAX_MARKER_SIZE, Math.round(nextSize)),
      );
      dispatch({
        type: "UPDATE_MARKER",
        markerId: activeMarker.id,
        changes: { size: clampedSize },
      });
    },
    [activeMarker, dispatch],
  );

  return (
    <div
      className="app-shell"
      data-mobile-tab={mobileTab}
      data-desktop-tab={desktopTab}
      data-editor-open={desktopPanelOpen ? "true" : "false"}
    >
      <GeneralHeader onAboutOpen={() => setAboutOpen(true)} />
      <InstallPrompt />
      <StartupLocationModal onComplete={loadAds} />

      <DesktopNavBar
        activeTab={desktopTab}
        panelOpen={desktopPanelOpen}
        onTabChange={handleDesktopTabChange}
        isLocationVisible={desktopLocationRowVisible}
        onLocationToggle={() =>
          setDesktopLocationRowVisible((isVisible) => !isVisible)
        }
        hasUnreadNews={news.hasUnread}
        onNewsOpen={() => void openNews("nav")}
        tabDots={tabDots}
      />

      <div
        className={`desktop-location-row-wrap${desktopLocationRowVisible ? "" : " is-hidden"}`}
      >
        <Suspense fallback={null}>
          <DesktopLocationBar />
        </Suspense>
      </div>

      <div
        className={`mobile-location-row-wrap${mobileLocationRowVisible ? "" : " is-hidden"}`}
      >
        <Suspense fallback={null}>
          <DesktopLocationBar />
        </Suspense>
      </div>
      {isMobileViewport && isMarkerEditorActive && activeMarker ? (
        <div
          className="mobile-marker-size-bar"
          role="group"
          aria-label={t("shell.markerSize.group")}
        >
          <p className="mobile-marker-size-bar__label">{t("shell.markerSize.label")}</p>
          <div className="mobile-marker-size-bar__controls">
            <input
              type="range"
              className="mobile-marker-size-bar__slider map-control-slider"
              min={MIN_MARKER_SIZE}
              max={MAX_MARKER_SIZE}
              step={1}
              value={Math.round(activeMarker.size)}
              onChange={(event) =>
                handleMobileMarkerSizeChange(Number(event.target.value))
              }
            />
            <span className="mobile-marker-size-bar__value">
              {Math.round(activeMarker.size)}px
            </span>
          </div>
        </div>
      ) : null}

      <div className="desktop-left-panel">
        <div
          ref={desktopInspectorRef}
          className={`desktop-settings-slide${desktopPanelOpen ? " is-open" : ""}`}
          aria-hidden={!desktopPanelOpen}
        >
          <div className="studio-panel-heading">
            <div><span className="studio-panel-eyebrow">{t("shell.nav.sections")}</span><h2>{t(`shell.nav.${desktopTab}`)}</h2></div>
            <button className="studio-panel-close" type="button" aria-label={t("shell.common.close")} onClick={() => changeDesktopPanelOpen(false)}><CloseIcon /></button>
          </div>
          <Suspense fallback={null}>
            <SettingsPanel activeTab={desktopTab} />
          </Suspense>
        </div>
      </div>

      <PreviewPanel />

      {isMobileViewport && mobileDrawerOpen ? (
        <SettingsDrawer
          mobileTab={mobileTab}
          onClose={() => setMobileDrawerOpen(false)}
        />
      ) : null}

      {isMobileViewport && isMarkerEditorActive ? (
        <button
          type="button"
          className="mobile-marker-edit-done"
          onClick={() => {
            dispatch({ type: "SET_MARKER_EDITOR_ACTIVE", active: false });
            dispatch({ type: "SET_ACTIVE_MARKER", markerId: null });
            setMobileDrawerOpen(false);
          }}
        >
          <CheckIcon />
          <span>{t("shell.markerSize.doneEditing")}</span>
        </button>
      ) : null}

      <MobileNavBar
        activeTab={mobileTab}
        drawerOpen={mobileDrawerOpen}
        isLocationVisible={mobileLocationRowVisible}
        onTabChange={handleMobileTabChange}
        tabDots={tabDots}
      />
      <Suspense fallback={null}>
        <ExportFab isMobile={isMobileViewport} />
      </Suspense>
      {isMobileViewport && news.hasUnread ? (
        <MobileNewsButton onOpen={() => void openNews("mobile_button")} />
      ) : null}

      <FooterNote />
      <AnalyticsConsent />
      {newsOpen && news.releases.length > 0 ? (
        <Suspense fallback={null}>
          <NewsModal releases={news.releases} onClose={() => setNewsOpen(false)} />
        </Suspense>
      ) : null}
      {aboutOpen ? (
        <Suspense fallback={null}>
          <AboutModal
            onClose={() => setAboutOpen(false)}
            onNewsOpen={() => void openNews("about")}
          />
        </Suspense>
      ) : null}
      {supportPrompt ? (
        <SupportModal
          posterNumber={supportPrompt.posterNumber}
          variant={supportPrompt.variant}
          onClose={() => setSupportPrompt(null)}
        />
      ) : null}
      {legalDoc ? (
        <Suspense fallback={null}>
          <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
        </Suspense>
      ) : null}
    </div>
  );
}
