import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const HOME = "https://field-atlas-studio.pages.dev/";
const read = (file: string) => readFileSync(new URL("../" + file, import.meta.url), "utf8");

describe("search discovery", () => {
  test("homepage is indexable and has consistent canonical and social metadata", () => {
    const html = read("index.html");
    expect(html).toContain('<meta name="robots" content="index,follow">');
    expect(html).toContain('<link rel="canonical" href="' + HOME + '">');
    expect(html).toContain('<meta property="og:url" content="' + HOME + '">');
    expect(html).toContain('<meta name="description"');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
    expect(html).toContain('<meta name="twitter:image" content="' + HOME + 'assets/social-preview.jpg">');
    expect(html).toContain('<noscript>');
    expect(html).toContain('The interactive map editor requires JavaScript and WebGL');
  });

  test("crawler files point at only valid canonical public pages", () => {
    expect(read("public/robots.txt")).toContain('Sitemap: ' + HOME + 'sitemap.xml');
    expect(read("public/robots.txt")).not.toMatch(/^Disallow:\s*\/\s*$/m);
    const urls = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
    expect(urls).toEqual([HOME, HOME + "privacy"]);
    expect(read("public/privacy.html")).toContain('<link rel="canonical" href="' + HOME + 'privacy">');
  });

  test("missing pages discourage indexing; discovery documentation describes limitations", () => {
    expect(read("public/404.html")).toContain('<meta name="robots" content="noindex, follow"');
    const llms = read("public/llms.txt");
    expect(llms).toContain("AGPL-3.0-or-later");
    expect(llms).toContain("Uncached map imagery requires an internet connection");
    expect(llms).toContain("RSVG is not raw vector geometry");
    expect(llms).toContain("Yousuf Amanuel");
  });
});
