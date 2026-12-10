import { chromium } from "playwright-core";
import fs from "node:fs";

const base = "http://localhost:3000";
const out = "test-results";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const logs = [];
function ok(cond, msg) {
  if (!cond) throw new Error(`ASSERT: ${msg}`);
  logs.push(`OK  ${msg}`);
}

async function login(page, email) {
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', "Demo123!");
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 20000 });
  await page.waitForLoadState("networkidle");
}

// Admin export
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "admin@unesa.ac.id");

  const csv = await page.request.get(`${base}/api/export?format=csv&dateFrom=2026-12-01&dateTo=2026-12-31`);
  const csvText = await csv.text();
  ok(csv.status() === 200, "Ekspor CSV mengembalikan 200");
  ok(csvText.includes("ID Laporan") && csvText.includes("Dompet kulit hitam"), "Isi CSV memuat kolom dan data laporan");
  ok(!csvText.includes("081234567789"), "CSV tidak memuat nomor HP lengkap");
  ok(!csvText.includes("Ada jahitan kecil"), "CSV tidak memuat jawaban verifikasi rahasia");
  ok((csv.headers()["content-disposition"] ?? "").includes(".csv"), "Header unduhan CSV benar");

  const xlsx = await page.request.get(`${base}/api/export?format=xlsx&dateFrom=2026-12-01&dateTo=2026-12-31`);
  ok(xlsx.status() === 200, "Ekspor Excel mengembalikan 200");
  ok(
    (xlsx.headers()["content-type"] ?? "").includes("spreadsheetml"),
    "Content-type Excel benar",
  );

  const print = await page.goto(`${base}/admin/rekap/print?dateFrom=2026-12-01&dateTo=2026-12-31`, {
    waitUntil: "networkidle",
  });
  ok(print.status() === 200, "Halaman cetak PDF dapat dibuka");
  const printText = await page.locator("body").innerText();
  ok(printText.includes("Rekapitulasi laporan barang"), "Halaman cetak memuat judul rekap");
  ok(!printText.includes("081234567789"), "Halaman cetak tidak memuat kontak pribadi");

  await page.goto(`${base}/admin/audit`, { waitUntil: "networkidle" });
  const audit = await page.locator("body").innerText();
  ok(audit.includes("Ekspor laporan"), "Ekspor tercatat di log audit");
  await context.close();
}

// RBAC
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "security@unesa.ac.id");
  await page.goto(`${base}/admin`, { waitUntil: "networkidle" });
  ok(page.url().includes("/akses-ditolak"), "Security tidak dapat membuka ruang admin");
  await page.goto(`${base}/security`, { waitUntil: "networkidle" });
  ok(page.url().endsWith("/security"), "Security dapat membuka dasbornya");
  await context.close();
}
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/security`, { waitUntil: "networkidle" });
  ok(page.url().includes("/akses-ditolak"), "Mahasiswa tidak dapat membuka ruang security");
  await context.close();
}

// Public privacy + mobile overflow
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const page = await context.newPage();
  await page.goto(`${base}/katalog`, { waitUntil: "networkidle" });
  const html = await page.content();
  ok(!html.includes("081234567789"), "HTML katalog tidak membocorkan nomor HP penemu");
  ok(!html.includes("Ada jahitan kecil di bagian dalam"), "HTML katalog tidak membocorkan jawaban verifikasi");
  const widths = await page.evaluate(() => ({
    inner: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  ok(widths.scroll <= widths.inner + 1, `Tidak ada overflow horizontal 360/390 px (${JSON.stringify(widths)})`);
  await page.screenshot({ path: `${out}/smoke-mobile-katalog.png`, fullPage: true });

  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/riwayat?tab=klaim`, { waitUntil: "networkidle" });
  const body = await page.locator("body").innerText();
  ok(body.includes("Menunggu verifikasi"), "Timeline klaim menampilkan status menunggu verifikasi");
  await page.screenshot({ path: `${out}/smoke-mobile-klaim.png`, fullPage: true });

  await page.goto(`${base}/lapor/hilang`, { waitUntil: "networkidle" });
  const widths2 = await page.evaluate(() => ({
    inner: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  ok(widths2.scroll <= widths2.inner + 1, "Form lapor tidak overflow di mobile");
  await page.screenshot({ path: `${out}/smoke-mobile-lapor.png`, fullPage: true });
  await context.close();
}

await browser.close();
fs.writeFileSync(`${out}/smoke-log.txt`, logs.join("\n"));
console.log(logs.join("\n"));
