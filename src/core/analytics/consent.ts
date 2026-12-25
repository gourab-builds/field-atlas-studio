/** Minimal, consent-only analytics for the public editor. No application events. */
export const MEASUREMENT_ID = "G-8KY65SGWD1";
export const PUBLIC_URL = "https://field-atlas-studio.pages.dev/";
export const PUBLIC_TITLE = "Field Atlas Studio | Custom Map Poster Maker";
export const CONSENT_KEY = "field-atlas-analytics-consent-v1";
export const OPEN_ANALYTICS_PREFERENCES = "field-atlas-analytics-preferences";
export type AnalyticsChoice = "accepted" | "declined" | null;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  [key: string]: unknown;
};

const DENIED = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

export function createAnalyticsController(win: AnalyticsWindow, doc: Document) {
  const disableKey = "ga-disable-" + MEASUREMENT_ID;
  const production = win.location.origin === new URL(PUBLIC_URL).origin &&
    (win.location.pathname === "/" || win.location.pathname === "/index.html");
  let choice: AnalyticsChoice = read();
  let attempted = false;
  let queue: unknown[] | undefined;
  let script: HTMLScriptElement | undefined;

  // Storage may be disabled by the visitor. Consent still works in memory.
  function read(): AnalyticsChoice {
    try {
      const value = win.localStorage.getItem(CONSENT_KEY);
      return value === "accepted" || value === "declined" ? value : null;
    } catch { return null; }
  }

  function enable() {
    if (!production || attempted || choice !== "accepted") return;
    attempted = true;
    win[disableKey] = false;
    queue = [];
    win.dataLayer = queue;
    function gtag(..._args: unknown[]) { queue?.push(arguments); }
    // No Google script exists yet. Queue only the approved consent/config/view.
    gtag("consent", "default", DENIED);
    gtag("consent", "update", { ...DENIED, analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", MEASUREMENT_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      restricted_data_processing: true,
      page_location: PUBLIC_URL,
      page_title: PUBLIC_TITLE,
      page_referrer: "",
      ignore_referrer: true,
      cookie_flags: "SameSite=Lax;Secure",
    });
    gtag("event", "page_view", {
      page_location: PUBLIC_URL,
      page_title: PUBLIC_TITLE,
      page_referrer: "",
    });
    script = doc.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
    doc.head.appendChild(script);
  }

  function disable() {
    // Google's opt-out flag prevents further collection. Do not send denied
    // consent pings, and discard a pending tag and any unprocessed commands.
    win[disableKey] = true;
    script?.remove();
    if (queue) queue.length = 0;
    // Remove this site's own analytics cookies, not editor settings or data.
    for (const name of ["_ga", "_ga_" + MEASUREMENT_ID.slice(2)]) {
      try {
        doc.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";
        if (production) doc.cookie = name + "=; Max-Age=0; Path=/; Domain=" +
          win.location.hostname + "; SameSite=Lax; Secure";
      } catch { /* cookie access may be disabled */ }
    }
  }

  function apply(next: AnalyticsChoice) {
    choice = next;
    if (next === "accepted") enable();
    // No cookie writes on first page load before an explicit choice.
    else if (attempted) disable();
    else win[disableKey] = true;
  }

  return {
    getChoice: () => choice,
    start: () => apply(choice),
    choose(next: Exclude<AnalyticsChoice, null>) {
      try { win.localStorage.setItem(CONSENT_KEY, next); } catch { /* in-memory choice */ }
      apply(next);
    },
    sync() { apply(read()); },
  };
}

let controller: ReturnType<typeof createAnalyticsController> | undefined;
export function getAnalyticsController() {
  return controller ??= createAnalyticsController(window as unknown as AnalyticsWindow, document);
}
