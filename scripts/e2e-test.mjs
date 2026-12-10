import { chromium } from "playwright-core";
import fs from "node:fs";

const base = "http://localhost:3000";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceKey) {
  throw new Error("Set SUPABASE_SERVICE_ROLE_KEY (lokal) untuk skrip E2E.");
}

async function rest(path) {
  const res = await fetch(`http://127.0.0.1:54321/rest/v1/${path}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  if (!res.ok) throw new Error(`REST ${res.status}: ${await res.text()}`);
  return res.json();
}

const out = "test-results";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const errors = [];
const log = [];

async function newPage() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: "id-ID" });
  const page = await context.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[console] ${page.url()} :: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${page.url()} :: ${e.message}`));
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

function assert(condition, message) {
  if (!condition) throw new Error(`ASSERT: ${message}`);
  log.push(`OK  ${message}`);
}

const stamp = Date.now().toString().slice(-5);
const lostTitle = `Dompet uji E2E ${stamp}`;

// ---------- 1. Mahasiswa membuat laporan hilang ----------
{
  const { context, page } = await newPage();
  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/lapor/hilang`, { waitUntil: "networkidle" });
  await page.locator("select").first().selectOption("1");
  await page.getByPlaceholder("Contoh: Dompet kulit hitam").fill(lostTitle);
  await page.getByPlaceholder("Contoh: Honda, Apple, atau tidak diketahui").fill("Uji");
  await page.getByPlaceholder("Warna, bahan, kondisi, dan ciri umum yang terlihat.").fill(
    "Dompet lipat hitam untuk pengujian alur end to end aplikasi.",
  );
  await page.getByRole("button", { name: /Lanjutkan/ }).click();
  await page.waitForTimeout(400);
  await page.locator("select").nth(1).selectOption("Perpustakaan Pusat");
  await page.getByPlaceholder("Contoh: Area meja baca lantai 1").fill("Meja uji E2E");
  await page.locator('input[type="time"]').fill("10:15");
  await page.getByRole("button", { name: /Lanjutkan/ }).click();
  await page.waitForTimeout(400);
  await page.locator('input[type="file"]').setInputFiles("public/images/items/wallet.jpg");
  await page.getByText("Ganti foto").waitFor({ timeout: 20000 });
  const question = page.locator('input[placeholder^="Apa ciri khusus"]').first();
  if ((await question.inputValue()).length < 10) await question.fill("Apa tanda khusus dompet uji ini?");
  await page.locator("textarea").last().fill("Ada tanda jahitan dan kartu nama pemilik.");
  await page.getByRole("checkbox").last().check();
  await page.getByRole("button", { name: /Kirim laporan/ }).click();
  await page.waitForURL(/\/lapor\/sukses\//, { timeout: 25000 });
  const body = await page.locator("body").innerText();
  assert(body.includes("laporanmu diterima"), "Laporan hilang tersimpan dan halaman sukses tampil");
  assert(body.includes("Menunggu moderasi"), "Status awal Menunggu moderasi");
  log.push(`URL sukses: ${page.url()}`);
  await page.screenshot({ path: `${out}/e2e-lapor-sukses.png`, fullPage: true });
  await context.close();
}

const [lostRow] = await rest(
  `reports?title=eq.${encodeURIComponent(lostTitle)}&select=id,code,moderation_status,reporter_id`,
);
assert(Boolean(lostRow), "Laporan ditemukan di database");
assert(lostRow.moderation_status === "pending", "Laporan baru belum tayang (pending)");
const beforeCatalog = await rest(
  `public_reports?id=eq.${lostRow.id}&select=id`,
);
assert(beforeCatalog.length === 0, "Laporan pending tidak muncul di view katalog publik");

// ---------- 2. Admin menyetujui laporan ----------
{
  const { context, page } = await newPage();
  await login(page, "admin@unesa.ac.id");
  await page.goto(`${base}/admin`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: new RegExp(lostTitle) }).click();
  await page.getByRole("heading", { name: new RegExp(lostTitle) }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Setujui & tayangkan/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  await page.getByText("Laporan disetujui dan tayang di katalog", { exact: false }).waitFor({ timeout: 15000 });
  const body = await page.locator("body").innerText();
  assert(body.includes("Laporan disetujui dan tayang di katalog"), "Admin berhasil menyetujui laporan");
  await page.screenshot({ path: `${out}/e2e-admin-approved.png`, fullPage: true });
  await context.close();
}

const [afterApprove] = await rest(`reports?id=eq.${lostRow.id}&select=moderation_status,published_at`);
assert(afterApprove.moderation_status === "published", "Status laporan menjadi published setelah moderasi");
const afterCatalog = await rest(`public_reports?id=eq.${lostRow.id}&select=id,title`);
assert(afterCatalog.length === 1, "Laporan tayang muncul di katalog publik");

// ---------- 3. Mahasiswa mengklaim barang TM-0271 setelah disetujui admin ----------
{
  const { context, page } = await newPage();
  await login(page, "admin@unesa.ac.id");
  await page.goto(`${base}/admin?jenis=found`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /Botol minum biru/ }).first().click();
  await page.getByRole("heading", { name: /TM-0271 \/ Botol minum biru/ }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Setujui & tayangkan/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  await context.close();
}
log.push("OK  Admin menyetujui TM-0271 untuk alur klaim");

{
  const { context, page } = await newPage();
  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/katalog?q=Botol%20minum%20biru`, { waitUntil: "networkidle" });
  await page.locator('a[href="/katalog/00000000-0000-4000-8000-000000000271"]').first().click();
  await page.getByRole("heading", { name: /Botol minum biru/, level: 1 }).waitFor({ timeout: 15000 });
  const body = await page.locator("body").innerText();
  assert(body.includes("TM-0271"), "Detail yang dibuka adalah TM-0271");
  assert(!body.includes("081234567789"), "Nomor HP lengkap tidak tampil di halaman publik");
  assert(body.includes("08••-••••-•789") || body.includes("08••"), "Kontak penemu tersamarkan");
  await page.getByRole("link", { name: /Ini barang saya/ }).click();
  await page.waitForURL(/\/klaim\//, { timeout: 20000 });
  await page.locator("textarea").first().fill("Botol biru ini punya stiker kecil di bagian bawah.");
  await page.locator('input[type="file"]').setInputFiles("public/images/items/bottle.jpg");
  await page.getByText("Ganti bukti").waitFor({ timeout: 20000 });
  const checks = page.getByRole("checkbox");
  await checks.last().check();
  await page.getByRole("button", { name: /Kirim pengajuan klaim/ }).click();
  await page.waitForURL(/\/klaim\/sukses/, { timeout: 20000 });
  assert((await page.locator("body").innerText()).includes("Klaim berhasil diajukan"), "Klaim berhasil diajukan");
  await page.screenshot({ path: `${out}/e2e-klaim-sukses.png`, fullPage: true });
  await context.close();
}

const [claimRow] = await rest(
  `claims?claimant_id=eq.11111111-1111-4111-8111-111111111111&status=eq.pending&select=id,code,report_id,created_at&order=created_at.desc&limit=1`,
);
assert(Boolean(claimRow), "Klaim baru tersimpan di database");
const [bottleItem] = await rest(`reports?id=eq.00000000-0000-4000-8000-000000000271&select=item_status`);
assert(bottleItem.item_status === "stored", "Status barang masih Disimpan sebelum klaim disetujui");

// ---------- 4. Security menyetujui klaim & serah terima ----------
{
  const { context, page } = await newPage();
  await login(page, "security@unesa.ac.id");
  await page.goto(`${base}/security/klaim/${claimRow.id}`, { waitUntil: "networkidle" });
  const body = await page.locator("body").innerText();
  assert(
    body.toUpperCase().includes("JAWABAN ACUAN"),
    "Halaman verifikasi menampilkan data privat untuk petugas",
  );
  await page.getByRole("button", { name: /Setujui klaim/ }).click();
  await page.getByRole("button", { name: /Ya, setujui/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  await page.getByText("Klaim sudah disetujui").waitFor({ timeout: 15000 });
  assert((await page.locator("body").innerText()).includes("Klaim sudah disetujui"), "Security menyetujui klaim");
  await page.screenshot({ path: `${out}/e2e-klaim-approved.png`, fullPage: true });

  await page.goto(`${base}/security/inventaris?item=00000000-0000-4000-8000-000000000271`, { waitUntil: "networkidle" });
  await page.getByRole("checkbox").nth(0).check();
  await page.getByRole("checkbox").nth(1).check();
  await page.getByRole("button", { name: /Konfirmasi serah terima/ }).click();
  await page.waitForURL(/ok=returned/, { timeout: 20000 });
  await page.getByText("Barang kembali ke pemilik", { exact: false }).waitFor({ timeout: 15000 });
  assert((await page.locator("body").innerText()).includes("Barang kembali ke pemilik"), "Serah terima berhasil dicatat");
  await page.screenshot({ path: `${out}/e2e-serah-terima.png`, fullPage: true });
  await context.close();
}

const [afterHandover] = await rest(`reports?id=eq.00000000-0000-4000-8000-000000000271&select=item_status`);
assert(afterHandover.item_status === "returned", "Status barang menjadi returned setelah serah terima");
const [audit] = await rest(
  `audit_logs?entity_id=eq.${claimRow.code}&select=action,actor_name&order=created_at.desc&limit=1`,
);
assert(Boolean(audit), "Keputusan klaim tercatat di log audit");

// ---------- 5. Riwayat menampilkan hasil ----------
{
  const { context, page } = await newPage();
  await login(page, "rina@mhs.unesa.ac.id");
  await page.goto(`${base}/riwayat?tab=klaim`, { waitUntil: "networkidle" });
  const body = await page.locator("body").innerText();
  assert(body.includes("Klaim disetujui"), "Riwayat menampilkan klaim disetujui");
  await page.screenshot({ path: `${out}/e2e-riwayat-klaim.png`, fullPage: true });
  await page.goto(`${base}/notifikasi`, { waitUntil: "networkidle" });
  const notif = await page.locator("body").innerText();
  assert(notif.includes("Klaim disetujui") || notif.includes("Barang sudah diserahkan"), "Notifikasi klaim diterima pengguna");
  await context.close();
}

await browser.close();
fs.writeFileSync(`${out}/e2e-log.txt`, log.join("\n"));
fs.writeFileSync(`${out}/e2e-errors.txt`, errors.join("\n"));
console.log(log.join("\n"));
console.log(`\nERRORS: ${errors.length}`);
if (errors.length) console.log(errors.join("\n"));
