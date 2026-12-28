/**
 * Memeriksa hasil `npm run build` terhadap sakelar halaman laporan:
 *
 *   node scripts/check-report-pages.mjs off   # PUBLIC_TURNSTILE_SITE_KEY kosong
 *   node scripts/check-report-pages.mjs on    # terisi
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const expected = process.argv[2];
assert.ok(["on", "off"].includes(expected), "Pakai: on atau off");

const dist = new URL("../dist/", import.meta.url).pathname;
const forms = { id: "lapor", en: "en/report" };
const thanks = { id: "lapor/terima-kasih", en: "en/report/thank-you" };
const reportPages = [...Object.values(forms), ...Object.values(thanks)].map(
  (path) => `${path}/index.html`,
);
const htmlFiles = readdirSync(dist, { recursive: true }).filter((file) =>
  file.endsWith(".html"),
);
const read = (file) => readFileSync(join(dist, file), "utf8");
const sitemap = read("sitemap-0.xml");
const turnstileScript =
  /<script[^>]*\ssrc="https:\/\/challenges\.cloudflare\.com\//;
const reportLink = /href="(https:\/\/sakala\.dev)?\/(lapor|en\/report)\//;

for (const file of htmlFiles) {
  if (reportPages.includes(file)) continue;
  const html = read(file);
  assert.doesNotMatch(html, turnstileScript, file);
  assert.ok(
    !html.includes('http-equiv="Content-Security-Policy"'),
    `CSP: ${file}`,
  );
  if (expected === "off") assert.doesNotMatch(html, reportLink, file);
}

if (expected === "off") {
  for (const file of reportPages) {
    assert.ok(!existsSync(join(dist, file)), `${file} ikut dibangun`);
  }
  assert.doesNotMatch(sitemap, /\/(lapor|en\/report)\//);
} else {
  assert.match(read("index.html"), /href="\/lapor\/"/);
  assert.match(read("en/index.html"), /href="\/en\/report\/"/);

  for (const [lang, path] of Object.entries(forms)) {
    const html = read(`${path}/index.html`);
    assert.match(html, /<form[^>]*method="post"/);
    assert.match(
      html,
      /action="https:\/\/[^"]+\/api\/v1\/public\/abuse-reports"/,
    );
    for (const name of [
      "target_url",
      "category",
      "description",
      "reporter_email",
      "reporter_name",
      "website",
    ]) {
      assert.ok(html.includes(`name="${name}"`), `${path}: ${name}`);
    }
    assert.ok(html.includes(`name="lang" value="${lang}"`));
    assert.match(html, turnstileScript);
    assert.match(html, /class="[^"]*cf-turnstile[^"]*"/);
    assert.match(html, /form-action 'self' https:\/\//);
    assert.match(html, /frame-src https:\/\/challenges\.cloudflare\.com;/);
    assert.ok(html.includes("mailto:abuse@sakala.dev"));
    assert.ok(html.includes('href="https://sakala.dev/lapor/"'));
    assert.ok(html.includes('href="https://sakala.dev/en/report/"'));
    assert.ok(sitemap.includes(`https://sakala.dev/${path}/<`), path);
  }

  for (const path of Object.values(thanks)) {
    const html = read(`${path}/index.html`);
    assert.match(html, /name="robots" content="noindex/);
    assert.match(html, /Content-Security-Policy/);
    assert.doesNotMatch(html, turnstileScript);
    assert.ok(!sitemap.includes(`/${path}/`));
  }
}

console.log(`Halaman laporan: ${expected}, ${htmlFiles.length} halaman lolos.`);
