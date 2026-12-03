/* ⬡ CK42X · ck42x.com
 * verify-web-export: check the HTML and crawl files served to visitors.
 * gold on black. sting once.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const origin = "https://flashbay.ck42x.com";
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const { devices } = JSON.parse(read("data/devices.json"));

function assertMetadata(html, path) {
  const head = html.slice(0, html.indexOf("</head>"));
  const has = (pattern) => assert.ok(pattern.test(head), `${path}: missing ${pattern}`);

  has(/<title\b[^>]*>[^<]+<\/title>/);
  has(/<meta\b[^>]+name="description"[^>]+content="[^"]+"/);
  has(/<meta\b[^>]+property="og:title"[^>]+content="[^"]+"/);
  assert.ok(head.includes(`rel="canonical" href="${origin}${path}"`), `${path}: wrong canonical`);
}

test("browse and search publish metadata and crawlable device links", () => {
  for (const [file, path] of [["index.html", "/"], ["explore.html", "/explore"]]) {
    const html = read(`dist/${file}`);
    assertMetadata(html, path);
    assert.match(html, /<a\b[^>]+href="\/device\/[a-z0-9-]+"/);
  }
});

test("the installer directory has its own page metadata", () => {
  assertMetadata(read("dist/flash.html"), "/flash");
});

test("each catalog device exports its own HTML and canonical URL", () => {
  const titles = new Set();

  for (const { id } of devices) {
    const path = `/device/${id}`;
    const html = read(`dist${path}.html`);
    assertMetadata(html, path);
    const title = html.match(/<title\b[^>]*>([^<]+)<\/title>/)?.[1];
    assert.ok(!titles.has(title), `duplicate title: ${id}`);
    titles.add(title);
    assert.doesNotMatch(html, /Loading device…/);
  }
});

test("robots points to a sitemap containing each exported device once", () => {
  assert.ok(read("dist/robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`));
  const xml = read("dist/sitemap.xml");
  assert.match(xml, /<urlset\b/);
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  assert.deepEqual(urls.sort(), [`${origin}/`, ...devices.map(({ id }) => `${origin}/device/${id}`)].sort());
});

test("Cloudflare has a 404 document rather than falling back to a 200 homepage", () => {
  const html = read("dist/404.html");
  assert.match(html, /name="robots"[^>]+content="noindex"/);
  assert.match(html, /Page not found/);
});
