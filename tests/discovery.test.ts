import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";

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

test("truthful structured website and application metadata retains upstream attribution", () => {
  const html = read("index.html");
  const raw = html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)?.[1];
  expect(raw).toBeTruthy();
  const graph = JSON.parse(raw!)["@graph"];
  const publisher = graph.find((node: any) => node["@type"] === "Person");
  const website = graph.find((node: any) => node["@type"] === "WebSite");
  const app = graph.find((node: any) => node["@type"] === "WebApplication");
  expect(publisher.name).toBe("Gourab Dandapat");
  expect(publisher.url).toBe("https://github.com/gourab-builds");
  expect(website.url).toBe(HOME);
  expect(website.publisher["@id"]).toBe(publisher["@id"]);
  expect(app.publisher["@id"]).toBe(publisher["@id"]);
  expect(app.isBasedOn.name).toBe("Terraink");
  expect(app.isBasedOn.creator.name).toBe("Yousuf Amanuel");
  expect(app.isAccessibleForFree).toBe(true);
  expect(raw).not.toContain("aggregateRating");
  expect(raw).not.toContain('"review"');
  expect(read("public/sitemap.xml").match(/<lastmod>2026-12-25<\/lastmod>/g)).toHaveLength(2);
  expect(html).toContain('href="/favicon.ico"');
  const icon = readFileSync(new URL("../public/favicon.ico", import.meta.url));
  expect(icon.readUInt16LE(2)).toBe(1);
  expect(icon.readUInt16LE(4)).toBe(2);
  for (const [index, size] of [16, 32].entries()) {
    const entry = 6 + index * 16;
    expect(icon[entry]).toBe(size);
    expect(icon[entry + 1]).toBe(size);
    const length = icon.readUInt32LE(entry + 8);
    const offset = icon.readUInt32LE(entry + 12);
    const expected = readFileSync(new URL("../public/assets/favicon-" + size + ".png", import.meta.url));
    expect(icon.subarray(offset, offset + length).equals(expected)).toBe(true);
  }
});

test("IndexNow ownership proof uses its exact root filename and UTF-8 key", () => {
  const directory = new URL("../public/", import.meta.url);
  const keys = readdirSync(directory).filter(name => /^[a-f0-9]{32}\.txt$/.test(name));
  const valid = (filename: string, content: string) =>
    /^[a-f0-9]{32}\.txt$/.test(filename) && content === filename.slice(0, -4);
  const fixture = "0123456789abcdef0123456789abcdef";
  expect(valid(fixture + ".txt", fixture)).toBe(true);
  expect(valid(fixture + ".txt", "wrong")).toBe(false);
  expect(valid("short.txt", "short")).toBe(false);
  // CI intentionally has no deployment authorization key. When present
  // locally, validate the ignored file without disclosing its location.
  for (const filename of keys) {
    expect(valid(filename, readFileSync(new URL(filename, directory), "utf8"))).toBe(true);
  }
});
