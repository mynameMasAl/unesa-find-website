import { chromium } from "playwright-core";
import fs from "node:fs";

const base = "http://localhost:3000";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY missing");
const out = "test-results";
fs.mkdirSync(out, { recursive: true });

async function rest(path) {
  const res = await fetch(`http://127.0.0.1:54321/rest/v1/${path}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  if (!res.ok) throw new Error(`REST ${res.status}: ${await res.text()}`);
  return res.json();
}

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const errors = [];
const logs = [];
function ok(cond, msg) {
  if (!cond) throw new Error(`ASSERT: ${msg}`);
  logs.push(`OK  ${msg}`);
}
async function newPage(viewport = { width: 1440, height: 1000 }, mobile = false) {
  const context = await browser.newContext({ viewport, locale: "id-ID", isMobile: mobile });
  const page = await context.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[console] ${page.url()} :: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${page.url()} :: ${e.message}`));
  return { context, page };
}
async function login(page, email, password) {
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  await page.waitForLoadState("networkidle");
}

const stamp = Date.now().toString().slice(-6);
const quickTitle = `Power bank uji cepat ${stamp}`;
const finderTitle = `Botol uji penitipan ${stamp}`;

// ============ SECURITY: dashboard + quick intake ============
const security = await newPage();
{
  const { page } = security;
  await login(page, "security@unesa.ac.id", "Demo123!");
  let t = await page.locator("body").innerText();
  ok(t.includes("Antrean verifikasi klaim") && t.includes("perlu diperiksa"), "Dasbor security menampilkan antrean klaim");
  ok(t.includes("Disimpan") && t.includes("Diklaim") && t.includes("Diserahkan"), "Kartu statistik security tampil");

  await page.goto(`${base}/security/input`, { waitUntil: "networkidle" });
  await page.locator("select").nth(0).selectOption("3");
  await page.getByPlaceholder("Dompet kulit hitam").fill(quickTitle);
  await page.getByPlaceholder("Warna, bahan, dan kondisi barang.").fill(
    "Power bank hitam 10.000 mAh ditemukan di lobi Gedung A1 dekat sofa.",
  );
  await page.locator("select").nth(1).selectOption("Kampus Ketintang");
  await page.locator("select").nth(2).selectOption("Gedung A1");
  await page.locator('input[type="time"]').fill("11:30");
  await page.locator('input[type="file"]').setInputFiles("public/images/items/phone.jpg");
  await page.getByText("Ganti foto").waitFor({ timeout: 20000 });
  await page.getByPlaceholder("A-03").fill("B-07");
  await page.getByPlaceholder("Nama penemu").fill("Petugas Gedung A1");
  await page.getByPlaceholder("08xxxxxxxxxx").fill("081234567001");
  await page.getByPlaceholder("Apa isi atau tanda khusus pada dompet?").fill("Apa warna dan merek power bank?");
  await page.getByPlaceholder("Tanda jahitan di bagian dalam.").fill("Hitam dengan stiker UNESA di bagian belakang.");
  const checks = page.getByRole("checkbox");
  await checks.nth(0).check();
  await checks.nth(1).check();
  await page.getByRole("button", { name: /Simpan & ajukan moderasi/ }).click();
  await page.waitForURL(/\/security\?ok=intake/, { timeout: 30000 });
  t = await page.locator("body").innerText();
  ok(t.includes("Temuan berhasil dicatat dan diajukan ke moderasi"), "Input temuan cepat berhasil disimpan");
}
const [quickRow] = await rest(
  `reports?title=eq.${encodeURIComponent(quickTitle)}&select=id,code,moderation_status,item_status,storage_location,type`,
);
ok(Boolean(quickRow) && quickRow.moderation_status === "pending", "Temuan cepat tersimpan sebagai pending");
ok(quickRow.item_status === "stored" && quickRow.storage_location === "Pos Security Ketintang • B-07", "Temuan cepat berstatus Disimpan dengan lokasi rak");

// ============ ADMIN: approve quick intake ============
const admin = await newPage();
{
  const { page } = admin;
  await login(page, "admin@unesa.ac.id", "Demo123!");
  await page.goto(`${base}/admin?jenis=found`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: new RegExp(quickTitle) }).click();
  await page.getByRole("heading", { name: new RegExp(quickTitle) }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Setujui & tayangkan/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  await page.getByText("Laporan disetujui dan tayang di katalog", { exact: false }).waitFor({ timeout: 15000 });
  ok(true, "Admin menyetujui temuan cepat");
  await page.goto(`${base}/security`, { waitUntil: "networkidle" });
  ok(page.url().endsWith("/security") && (await page.locator("body").innerText()).includes("Dasbor security"), "Admin tetap dapat membuka dasbor security");
}

// ============ RINA: claim quick found item ============
const rina = await newPage();
{
  const { page } = rina;
  await login(page, "rina@mhs.unesa.ac.id", "Demo123!");
  await page.goto(`${base}/katalog?q=${encodeURIComponent(quickTitle)}`, { waitUntil: "networkidle" });
  await page.locator(`a[href="/katalog/${quickRow.id}"]`).first().click();
  await page.getByRole("heading", { name: new RegExp(quickTitle), level: 1 }).waitFor({ timeout: 15000 });
  await page.getByRole("link", { name: /Ini barang saya/ }).click();
  await page.waitForURL(/\/klaim\//, { timeout: 20000 });
  await page.locator("textarea").first().fill("Power bank ini milik saya, ada stiker UNESA di belakang.");
  await page.locator('input[type="file"]').setInputFiles("public/images/items/phone.jpg");
  await page.getByText("Ganti bukti").waitFor({ timeout: 20000 });
  await page.getByRole("checkbox").last().check();
  await page.getByRole("button", { name: /Kirim pengajuan klaim/ }).click();
  await page.waitForURL(/\/klaim\/sukses/, { timeout: 20000 });
  ok((await page.locator("body").innerText()).includes("Klaim berhasil diajukan"), "Klaim atas temuan cepat berhasil diajukan");
}

// ============ SECURITY: verify claim, evidence, handover ============
{
  const { page } = security;
  await page.goto(`${base}/security/klaim`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: new RegExp(quickTitle) }).first().click();
  await page.getByRole("heading", { name: /Verifikasi klaim/ }).waitFor({ timeout: 15000 });
  const evidenceImg = page.locator('img[alt="Bukti klaim"]');
  await evidenceImg.waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  const loaded = await evidenceImg.evaluate((el) => el.complete && el.naturalWidth > 0);
  ok(loaded, "Bukti klaim privat dapat dimuat lewat signed URL");
  ok((await page.locator("body").innerText()).toUpperCase().includes("JAWABAN ACUAN"), "Data privat penemu tampil untuk petugas");
  await page.getByRole("button", { name: /Setujui klaim/ }).click();
  await page.getByRole("button", { name: /Ya, setujui/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  await page.getByText("Klaim sudah disetujui").waitFor({ timeout: 15000 });
  ok(true, "Security menyetujui klaim temuan cepat");

  let [item] = await rest(`reports?id=eq.${quickRow.id}&select=item_status`);
  ok(item.item_status === "claimed", "Status barang menjadi Diklaim setelah klaim disetujui");

  await page.getByRole("link", { name: /Buka inventaris/ }).click();
  await page.getByRole("button", { name: /Konfirmasi serah terima/ }).waitFor({ timeout: 15000 });
  const checks = page.getByRole("checkbox");
  await checks.nth(0).check();
  await checks.nth(1).check();
  await page.getByRole("button", { name: /Konfirmasi serah terima/ }).click();
  await page.waitForURL(/ok=returned/, { timeout: 20000 });
  await page.getByText("Barang kembali ke pemilik", { exact: false }).waitFor({ timeout: 15000 });
  ok(true, "Serah terima barang berhasil dicatat");

  [item] = await rest(`reports?id=eq.${quickRow.id}&select=item_status`);
  ok(item.item_status === "returned", "Status barang menjadi Diserahkan setelah serah terima");
  const handover = await rest(`handovers?report_id=eq.${quickRow.id}&select=receiver_name,note`);
  ok(handover.length === 1 && handover[0].receiver_name === "Rina Amelia", "Data serah terima tersimpan (penerima Rina Amelia)");
}

// ============ SECURITY: reject claim KL-0046 ============
{
  const { page } = security;
  await page.goto(`${base}/security/klaim/00000000-0000-4000-9000-000000000046`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Tolak \/ minta perbaikan/ }).click();
  await page.getByRole("button", { name: /Kirim penolakan/ }).click();
  await page.waitForURL(/ok=rejected/, { timeout: 20000 });
  await page.getByText("Klaim sudah ditolak").waitFor({ timeout: 15000 });
  ok(true, "Security dapat menolak klaim dengan alasan");
  const [claim] = await rest(`claims?id=eq.00000000-0000-4000-9000-000000000046&select=status,rejection_reason`);
  ok(claim.status === "rejected" && Boolean(claim.rejection_reason), "Klaim ditolak tersimpan dengan alasan");
  await page.goto(`${base}/admin`, { waitUntil: "networkidle" });
  ok(page.url().includes("/akses-ditolak"), "Security tidak dapat membuka ruang admin");
}

// ============ RINA: with_finder report -> admin approve -> security store item ============
{
  const { page } = rina;
  await page.goto(`${base}/lapor/temuan`, { waitUntil: "networkidle" });
  await page.locator("select").first().selectOption("2");
  await page.getByPlaceholder("Contoh: Botol minum biru").fill(finderTitle);
  await page.getByPlaceholder("Contoh: Honda, Apple, atau tidak diketahui").fill("Uji");
  await page.getByPlaceholder("Warna, bahan, kondisi, dan ciri umum yang terlihat.").fill(
    "Botol minum biru ditemukan di meja kantin FT, masih dipegang penemu untuk pengujian.",
  );
  await page.getByRole("button", { name: /Lanjutkan/ }).click();
  await page.waitForTimeout(300);
  await page.getByText("Masih saya pegang").click();
  await page.locator("select").nth(1).selectOption("Kantin FT");
  await page.getByPlaceholder("Contoh: Area meja baca lantai 1").fill("Meja uji penitipan");
  await page.locator('input[type="date"]').fill("2026-12-17");
  await page.locator('input[type="time"]').fill("12:00");
  await page.getByRole("button", { name: /Lanjutkan/ }).click();
  await page.waitForTimeout(300);
  await page.locator('input[type="file"]').setInputFiles("public/images/items/bottle.jpg");
  await page.getByText("Ganti foto").waitFor({ timeout: 20000 });
  await page.getByPlaceholder("Tuliskan ciri yang hanya diketahui pemilik.").fill("Tutup biru tua dan ada penyok kecil di dasar botol.");
  await page.getByPlaceholder("Nama sesuai identitas").fill("Rina");
  await page.getByPlaceholder("08xxxxxxxxxx").fill("081234567123");
  await page.getByRole("checkbox").last().check();
  await page.getByRole("button", { name: /Kirim laporan/ }).click();
  await page.waitForURL(/\/lapor\/sukses\//, { timeout: 30000 });
  ok(true, "Laporan temuan dengan opsi masih di penemu berhasil dikirim");
}
const [finderRow] = await rest(
  `reports?title=eq.${encodeURIComponent(finderTitle)}&select=id,moderation_status,item_status,storage_location`,
);
ok(finderRow.item_status === "with_finder" && finderRow.storage_location === null, "Laporan dengan penemu berstatus with_finder tanpa lokasi rak");
{
  const { page } = admin;
  await page.goto(`${base}/admin?jenis=found`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: new RegExp(finderTitle) }).click();
  await page.getByRole("heading", { name: new RegExp(finderTitle) }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Setujui & tayangkan/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  ok(true, "Admin menyetujui laporan with_finder");
}
{
  const { page } = security;
  await page.goto(`${base}/security/inventaris?item=${finderRow.id}`, { waitUntil: "networkidle" });
  await page.getByText("Terima barang di pos", { exact: false }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Terima & simpan barang/ }).click();
  await page.waitForURL(/ok=stored/, { timeout: 20000 });
  await page.getByText("Barang berhasil diterima dan dicatat sebagai Disimpan", { exact: false }).waitFor({ timeout: 15000 });
  ok(true, "Security dapat menerima dan menyimpan barang dari penemu");
  const [it] = await rest(`reports?id=eq.${finderRow.id}&select=item_status,storage_location`);
  ok(it.item_status === "stored" && Boolean(it.storage_location), "Barang berubah menjadi Disimpan setelah diterima di pos");
}

// ============ RINA: notifications mark all read ============
{
  const { page } = rina;
  await page.goto(`${base}/notifikasi`, { waitUntil: "networkidle" });
  let t = await page.locator("body").innerText();
  ok(t.includes("Notifikasi") && t.includes("Tandai semua dibaca"), "Halaman notifikasi menampilkan notifikasi belum dibaca");
  await page.getByRole("button", { name: /Tandai semua dibaca/ }).click();
  await page.getByText("Semua notifikasi sudah dibaca").waitFor({ timeout: 15000 });
  ok(true, "Tombol tandai semua dibaca berfungsi");
  const unread = await rest(`notifications?user_id=eq.11111111-1111-4111-8111-111111111111&is_read=eq.false&select=id`);
  ok(unread.length === 0, "Semua notifikasi Rina tercatat sudah dibaca di database");
}

// ============ MOBILE OVERFLOW ============
{
  const mob = await newPage({ width: 390, height: 844 }, true);
  const { page } = mob;
  for (const path of ["/daftar", "/login", "/katalog", "/katalog/00000000-0000-4000-8000-000000000261"]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const w = await page.evaluate(() => ({ inner: window.innerWidth, scroll: document.documentElement.scrollWidth }));
    ok(w.scroll <= w.inner + 1, `Tidak ada overflow horizontal di ${path} (${JSON.stringify(w)})`);
  }
  await mob.context.close();
}

fs.writeFileSync(`${out}/full-b-log.txt`, logs.join("\n"));
fs.writeFileSync(`${out}/full-b-errors.txt`, errors.join("\n"));
console.log(logs.join("\n"));
console.log(`\nERRORS: ${errors.length}`);
if (errors.length) console.log(errors.join("\n"));
await rina.context.close();
await admin.context.close();
await security.context.close();
await browser.close();
