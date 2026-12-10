import { chromium } from "playwright-core";
import fs from "node:fs";

const base = "http://localhost:3000";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const logs = [];
const ok = (c, m) => {
  if (!c) throw new Error(`ASSERT: ${m}`);
  logs.push(`OK  ${m}`);
};
async function rest(path) {
  const res = await fetch(`http://127.0.0.1:54321/rest/v1/${path}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  return res.json();
}
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
async function login(page, email) {
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', "Demo123!");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 });
  await page.waitForLoadState("networkidle");
}

// Klaim yang sudah disetujui: kontak penemu terbuka untuk pengklaim
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/katalog/00000000-0000-4000-8000-000000000271`, { waitUntil: "networkidle" });
  const body = await page.locator("body").innerText();
  ok(body.includes("0812-3456-7003") || body.includes("081234567003"), "Kontak penemu terbuka setelah klaim disetujui");
  ok(body.includes("Klaim disetujui"), "Detail menampilkan status klaim disetujui");
  await page.screenshot({ path: "test-results/check-contact-approved.png", fullPage: true });
  await context.close();
}

// Revisi laporan: form terisi dari laporan lama
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/lapor/hilang?from=00000000-0000-4000-8000-000000000262`, { waitUntil: "networkidle" });
  const title = await page.locator('input[placeholder="Contoh: Dompet kulit hitam"]').inputValue();
  ok(title === "Dompet kulit hitam", "Form revisi terisi judul laporan lama");
  const text = await page.locator("body").innerText();
  ok(text.includes("memperbaiki laporan lama"), "Peringatan revisi tampil");
  await page.screenshot({ path: "test-results/check-revision.png", fullPage: true });
  await context.close();
}

// Admin menolak laporan
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "admin@unesa.ac.id");
  await page.goto(`${base}/admin?report=00000000-0000-4000-8000-000000000270`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /LP-0270/ }).waitFor();
  await page.getByRole("button", { name: /Tolak laporan/ }).click();
  await page.getByRole("button", { name: /Kirim penolakan/ }).click();
  await page.waitForURL(/ok=rejected/, { timeout: 20000 });
  await page.getByText("Laporan ditolak", { exact: false }).waitFor();
  ok(true, "Admin dapat menolak laporan dengan alasan");
  await context.close();
}
{
  const [row] = await rest(`reports?id=eq.00000000-0000-4000-8000-000000000270&select=moderation_status,rejection_reason`);
  ok(row.moderation_status === "rejected" && row.rejection_reason, "Status laporan menjadi rejected + alasan tersimpan");
}

// Security menolak klaim
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  await login(page, "security@unesa.ac.id");
  await page.goto(`${base}/security/klaim/00000000-0000-4000-9000-000000000046`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Tolak \/ minta perbaikan/ }).click();
  await page.getByRole("button", { name: /Kirim penolakan/ }).click();
  await page.waitForURL(/ok=rejected/, { timeout: 20000 });
  await page.getByText("Klaim sudah ditolak").waitFor();
  ok(true, "Security dapat menolak klaim dengan alasan");
  await context.close();
}
{
  const [row] = await rest(`claims?id=eq.00000000-0000-4000-9000-000000000046&select=status,rejection_reason`);
  ok(row.status === "rejected" && row.rejection_reason, "Status klaim menjadi rejected + alasan tersimpan");
}

await browser.close();
fs.writeFileSync("test-results/check-log.txt", logs.join("\n"));
console.log(logs.join("\n"));
