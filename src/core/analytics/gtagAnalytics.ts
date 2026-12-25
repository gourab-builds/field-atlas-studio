/**
 * Minimal GA4 event wrapper.
 *
 * Inherited feature telemetry is deliberately disabled. The separate public
 * consent controller counts only canonical page views, without collecting any
 * map searches, locations, designs, feature events or user properties.
 */
type AnalyticsParams = Record<string, string | number | boolean>;

type Gtag = (
  command: "event" | "set",
  actionOrTarget: string,
  params?: AnalyticsParams | { user_properties: AnalyticsParams },
) => void;

function getGtag(): Gtag | null {
  return null;
}

export function trackEvent(name: string, params?: AnalyticsParams): void {
  const gtag = getGtag();
  if (!gtag) return;
  try {
    gtag("event", name, params);
  } catch {
    // ignore
  }
}

/**
 * Sets a GA4 user property — attached to this user going forward until
 * changed, unlike trackEvent params which are a point-in-time log entry.
 * Use for "current total" style values (e.g. lifetime export count), not
 * for per-occurrence data.
 */
export function setUserProperty(name: string, value: AnalyticsParams[string]): void {
  const gtag = getGtag();
  if (!gtag) return;
  try {
    gtag("set", "user_properties", { [name]: value });
  } catch {
    // ignore
  }
}
