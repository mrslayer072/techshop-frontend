import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Use exact filenames even on Windows, where a case mismatch can go unnoticed.
const files = new Set(
  readdirSync("out", { recursive: true }).map((file) =>
    file.replaceAll("\\", "/"),
  ),
);
const pages = [...files].filter((file) => file.endsWith(".html"));
const home = readFileSync("out/index.html", "utf8");
const prefix = home.match(/src="([^"]*)\/_next\//)?.[1] ?? "";
let references = 0;

for (const page of pages) {
  const html = readFileSync(join("out", page), "utf8");
  for (const [, url] of html.matchAll(
    /<(?:a|img|script)\b[^>]*?\s(?:href|src)="(\/[^"]*)"/g,
  )) {
    assert(
      url.startsWith(prefix + "/"),
      `${page} links outside the site at ${url}`,
    );
    const path = decodeURIComponent(
      url.slice(prefix.length + 1).split(/[?#]/)[0],
    );
    const target = !path || path.endsWith("/") ? path + "index.html" : path;
    assert(files.has(target), `${page} references missing file ${target}`);
    references++;
  }
}

assert(
  pages.includes("products/index.html") && references > 0,
  "Missing storefront export",
);
console.log(
  `Checked ${references} links and assets across ${pages.length} HTML files.`,
);
