/* ⬡ CK42X · ck42x.com
 * write-sitemap: publish crawl files from the exported catalog.
 * gold on black. sting once.
 */
import { writeFileSync } from "node:fs";
import catalog from "../data/devices.json" with { type: "json" };

const origin = "https://flashbay.ck42x.com";
const output = new URL("../dist/", import.meta.url);
const urls = [origin + "/", ...catalog.devices.map(({ id }) => `${origin}/device/${encodeURIComponent(id)}`)];
const entries = urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n");

writeFileSync(
  new URL("sitemap.xml", output),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
);

writeFileSync(new URL("robots.txt", output), `User-agent: *\nDisallow:\nSitemap: ${origin}/sitemap.xml\n`);
