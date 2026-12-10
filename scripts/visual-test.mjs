import { chromium } from "playwright-core";
import fs from "node:fs";

const base = "http://localhost:3000";
const out = "test-results";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});

const errors = [];

async function newPage(viewport, mobile = false) {
  const context = await browser.newContext({
    viewport,
    isMobile: mobile,
    deviceScaleFactor: 1,
    locale: "id-ID",
  });
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`[console] ${page.url()} :: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`[pageerror] ${page.url()} :: ${err.message}`));
  return { context, page };
}

async function login(page, email) {
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', "Demo123!");
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 20000 });
  await page.waitForLoadState("networkidle");
}

async function shot(page, name) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}

// Mobile user
{
  const { context, page } = await newPage({ width: 390, height: 844 }, true);
  await page.goto(base, { waitUntil: "networkidle" });
  await shot(page, "m-home");
  await page.goto(`${base}/katalog`, { waitUntil: "networkidle" });
  await shot(page, "m-katalog");
  const first = page.locator('a[href^="/katalog/"]').first();
  await first.click();
  await page.waitForLoadState("networkidle");
  await shot(page, "m-detail");
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await shot(page, "m-login");
  await login(page, "rina@mhs.unesa.ac.id");
  await shot(page, "m-home-auth");
  await page.goto(`${base}/lapor/hilang`, { waitUntil: "networkidle" });
  await shot(page, "m-lapor");
  await page.goto(`${base}/riwayat`, { waitUntil: "networkidle" });
  await shot(page, "m-riwayat");
  await page.goto(`${base}/riwayat?tab=klaim`, { waitUntil: "networkidle" });
  await shot(page, "m-riwayat-klaim");
  await page.goto(`${base}/notifikasi`, { waitUntil: "networkidle" });
  await shot(page, "m-notifikasi");
  await page.goto(`${base}/laporan/00000000-0000-4000-8000-000000000262/rekomendasi`, { waitUntil: "networkidle" });
  await shot(page, "m-rekomendasi");
  await page.goto(`${base}/katalog/00000000-0000-4000-8000-000000000261`, { waitUntil: "networkidle" });
  await shot(page, "m-detail-auth");
  await context.close();
}

// Desktop security
{
  const { context, page } = await newPage({ width: 1440, height: 960 });
  await login(page, "security@unesa.ac.id");
  await shot(page, "d-security");
  await page.goto(`${base}/security/inventaris`, { waitUntil: "networkidle" });
  await shot(page, "d-inventaris");
  await page.goto(`${base}/security/inventaris?item=00000000-0000-4000-8000-000000000256`, { waitUntil: "networkidle" });
  await shot(page, "d-inventaris-claimed");
  await page.goto(`${base}/security/klaim/00000000-0000-4000-9000-000000000048`, { waitUntil: "networkidle" });
  await shot(page, "d-klaim");
  await page.goto(`${base}/security/input`, { waitUntil: "networkidle" });
  await shot(page, "d-input");
  await context.close();
}

// Desktop admin
{
  const { context, page } = await newPage({ width: 1440, height: 960 });
  await login(page, "admin@unesa.ac.id");
  await shot(page, "d-admin");
  await page.goto(`${base}/admin/rekap`, { waitUntil: "networkidle" });
  await shot(page, "d-rekap");
  await page.goto(`${base}/admin/audit`, { waitUntil: "networkidle" });
  await shot(page, "d-audit");
  await context.close();
}

await browser.close();
fs.writeFileSync(`${out}/errors.txt`, errors.join("\n"));
console.log(`done; errors=${errors.length}`);
