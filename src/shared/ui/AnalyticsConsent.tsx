import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CONSENT_KEY, OPEN_ANALYTICS_PREFERENCES, getAnalyticsController,
  type AnalyticsChoice,
} from "@/core/analytics/consent";

/** Non-modal, keyboard-operable privacy choices with equally weighted buttons. */
export default function AnalyticsConsent() {
  const controller = getAnalyticsController();
  const [choice, setChoice] = useState<AnalyticsChoice>(controller.getChoice());
  const [open, setOpen] = useState(choice === null);
  useEffect(() => {
    controller.start();
    const show = () => {
      setOpen(true);
      requestAnimationFrame(() => document.getElementById("analytics-preferences-title")?.focus());
    };
    const sync = (event: StorageEvent) => {
      if (event.key !== CONSENT_KEY && event.key !== null) return;
      controller.sync();
      setChoice(controller.getChoice());
      setOpen(controller.getChoice() === null);
    };
    window.addEventListener(OPEN_ANALYTICS_PREFERENCES, show);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(OPEN_ANALYTICS_PREFERENCES, show);
      window.removeEventListener("storage", sync);
    };
  }, [controller]);

  function choose(next: Exclude<AnalyticsChoice, null>) {
    controller.choose(next);
    setChoice(next);
    setOpen(false);
    document.getElementById("analytics-preferences-link")?.focus({ preventScroll: true });
  }

  return createPortal(
    <section className="atlas-analytics-panel" id="analytics-preferences-panel"
      aria-labelledby="analytics-preferences-title" hidden={!open}>
      <h2 id="analytics-preferences-title" tabIndex={-1}>Optional website analytics</h2>
      <p>Allow Google Analytics to count visits to the public editor? The map editor works either way. Your searches, map locations, designs, markers, routes and settings are not included. <a href="/privacy.html" target="_blank" rel="noopener noreferrer">Privacy &amp; data</a>.</p>
      {choice !== null && <p className="atlas-analytics-status">Current preference: {choice === "accepted" ? "Allowed" : "Declined"}. If you turn analytics off after it starts, re-enabling takes effect on your next page load.</p>}
      <div className="atlas-analytics-actions">
        <button type="button" onClick={() => choose("declined")}>Decline</button>
        <button type="button" onClick={() => choose("accepted")}>Allow analytics</button>
      </div>
    </section>, document.body,
  );
}
