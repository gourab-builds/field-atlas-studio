import { describe, expect, test } from "bun:test";
import {
  createAnalyticsController, CONSENT_KEY, MEASUREMENT_ID, PUBLIC_URL,
  PUBLIC_TITLE, type AnalyticsChoice,
} from "../src/core/analytics/consent";
import { trackEvent, setUserProperty } from "../src/core/analytics/gtagAnalytics";

function harness(url = PUBLIC_URL + "?search=private-location#private-design", saved: AnalyticsChoice = null) {
  const items = new Map<string, string>();
  if (saved) items.set(CONSENT_KEY, saved);
  const scripts: Array<{ src: string; removed: boolean; remove(): void }> = [];
  const cookieWrites: string[] = [];
  const win = {
    location: new URL(url),
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
    },
  } as unknown as Parameters<typeof createAnalyticsController>[0];
  const doc = {
    createElement: () => ({ src: "", removed: false, remove() { this.removed = true; } }),
    head: { appendChild(script: typeof scripts[number]) { scripts.push(script); } },
    set cookie(value: string) { cookieWrites.push(value); },
  } as unknown as Document;
  const controller = createAnalyticsController(win, doc);
  const commands = () => win.dataLayer?.map(command => Array.from(command as ArrayLike<unknown>)) ?? [];
  return { controller, items, scripts, commands, cookieWrites, win };
}

describe("consent-only public analytics", () => {
  test("untouched and declined visitors load no tag, queue nothing and set no cookies", () => {
    const h = harness();
    h.controller.start();
    h.controller.choose("declined");
    expect(h.items.get(CONSENT_KEY)).toBe("declined");
    expect(h.scripts).toHaveLength(0);
    expect(h.commands()).toHaveLength(0);
    expect(h.cookieWrites).toHaveLength(0);
    expect(h.win["ga-disable-" + MEASUREMENT_ID]).toBe(true);
  });

  test("accept loads one tag and queues a single sanitized page view, no ad consent", () => {
    const h = harness();
    h.controller.start();
    h.controller.choose("accepted");
    h.controller.start(); // React StrictMode multiple effect executions
    h.controller.choose("accepted");
    expect(h.scripts).toHaveLength(1);
    expect(h.scripts[0].src).toBe("https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID);
    expect(h.commands().filter(command => command[0] === "event")).toEqual([
      ["event", "page_view", { page_location: PUBLIC_URL, page_title: PUBLIC_TITLE, page_referrer: "" }],
    ]);
    const commands = h.commands();
    expect(commands[0]).toEqual(["consent", "default", {
      analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    }]);
    const config = commands.find(command => command[0] === "config");
    expect(config?.[2]).toMatchObject({
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, ignore_referrer: true,
    });
    expect(JSON.stringify(commands)).not.toContain("private-location");
    expect(JSON.stringify(commands)).not.toContain("private-design");
  });

  test("saved consent works once, withdrawal clears the pending tag and analytics cookies", () => {
    const h = harness(PUBLIC_URL, "accepted");
    h.controller.start();
    expect(h.scripts).toHaveLength(1);
    h.controller.choose("declined");
    expect(h.scripts[0].removed).toBe(true);
    expect(h.win["ga-disable-" + MEASUREMENT_ID]).toBe(true);
    expect(h.commands()).toHaveLength(0);
    expect(h.cookieWrites).toHaveLength(4);
    expect(h.cookieWrites.every(cookie => cookie.startsWith("_ga") && cookie.includes("Max-Age=0"))).toBe(true);
    h.controller.choose("accepted");
    expect(h.scripts).toHaveLength(1);
    expect(h.commands()).toHaveLength(0);
    expect(h.win["ga-disable-" + MEASUREMENT_ID]).toBe(true);
  });

  test("preview/local/unknown paths and privacy pages never load Google", () => {
    for (const url of ["http://localhost:7200/", "https://preview.field-atlas-studio.pages.dev/", PUBLIC_URL + "privacy", PUBLIC_URL + "admin"]) {
      const h = harness(url, "accepted");
      h.controller.start();
      h.controller.choose("accepted");
      expect(h.scripts).toHaveLength(0);
      expect(h.commands()).toHaveLength(0);
    }
  });

  test("storage changes withdraw across open editor tabs", () => {
    const h = harness(PUBLIC_URL, "accepted");
    h.controller.start();
    h.items.set(CONSENT_KEY, "declined");
    h.controller.sync();
    expect(h.scripts[0].removed).toBe(true);
    expect(h.win["ga-disable-" + MEASUREMENT_ID]).toBe(true);
  });

  test("inherited feature analytics remains a no-op", () => {
    expect(() => trackEvent("private_search", { location: "private" })).not.toThrow();
    expect(() => setUserProperty("private_setting", "private")).not.toThrow();
  });
});
