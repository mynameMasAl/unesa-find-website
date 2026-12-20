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

async function newPage(viewport = { width: 1440, height: 1000 }) {
  const context = await browser.newContext({ viewport, locale: "id-ID" });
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
const foundTitle = `Dompet hitam uji temuan ${stamp}`;

// ================= A. GUEST / PUBLIC =================
{
  const { context, page } = await newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  let body = await page.locator("body").innerText();
  ok(body.includes("UNESA Find & Return"), "Header menampilkan nama UNESA Find & Return");
  ok(!body.includes("SIMULASI • Barang dan informasi"), "Banner kuning simulasi sudah dihapus");
  ok(body.includes("Dompet kulit hitam"), "Beranda menampilkan temuan terbaru");

  await page.goto(`${base}/katalog`, { waitUntil: "networkidle" });
  body = await page.locator("body").innerText();
  ok(body.includes("8 hasil") && body.includes("Barang temuan") && body.includes("Barang hilang"), "Katalog menampilkan tab temuan dan hilang");
  const cardsFound = await page.locator('a[href^="/katalog/0000"]').count();
  ok(cardsFound === 8, `Tab temuan berisi 8 kartu (aktual ${cardsFound})`);
  await page.goto(`${base}/katalog?tab=hilang`, { waitUntil: "networkidle" });
  body = await page.locator("body").innerText();
  const cardsLost = await page.locator('a[href^="/katalog/0000"]').count();
  ok(body.includes("7 hasil") && cardsLost === 7, `Tab barang hilang berisi 7 kartu (aktual ${cardsLost})`);

  await page.goto(`${base}/katalog?q=Dompet`, { waitUntil: "networkidle" });
  body = await page.locator("body").innerText();
  ok(body.includes("Dompet kulit hitam") && !body.includes("Botol minum biru"), "Pencarian kata kunci menyaring katalog");

  await page.goto(`${base}/katalog?category=botol`, { waitUntil: "networkidle" });
  body = await page.locator("body").innerText();
  ok(body.includes("Botol minum biru") && !body.includes("Dompet kulit hitam"), "Filter kategori menyaring katalog");

  await page.goto(`${base}/katalog?q=zzzztidakada`, { waitUntil: "networkidle" });
  body = await page.locator("body").innerText();
  ok(body.includes("Belum ada yang sesuai") && body.includes("Hapus semua filter"), "Empty state pencarian tampil");

  await page.goto(`${base}/katalog/00000000-0000-4000-8000-000000000261`, { waitUntil: "networkidle" });
  const html = await page.content();
  body = await page.locator("body").innerText();
  ok(body.includes("Dompet kulit hitam") && body.includes("Ini barang saya") === false, "Detail publik tampil untuk tamu");
  ok(!html.includes("081234567123") && !html.includes("Ada jahitan kecil di bagian dalam"), "Detail publik tidak membocorkan kontak/jawaban rahasia");
  ok(body.includes("08••-••••-•123"), "Kontak penemu tersamarkan");

  for (const path of ["/privasi", "/syarat"]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const t = await page.locator("body").innerText();
    ok(t.includes(path === "/privasi" ? "Kebijakan Privasi" : "Syarat Layanan"), `Halaman ${path} dapat dibuka`);
  }

  await page.goto(`${base}/lapor/hilang`, { waitUntil: "networkidle" });
  ok(page.url().includes("/login"), "Tamu yang membuka /lapor diarahkan ke login");
  await page.goto(`${base}/admin`, { waitUntil: "networkidle" });
  ok(page.url().includes("/login"), "Tamu yang membuka /admin diarahkan ke login");
  await context.close();
}

// ================= B. LOGIN, ROLE, PROFIL, LOGOUT =================
{
  const { context, page } = await newPage();
  await page.goto(`${base}/login`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', "rina@mhs.unesa.ac.id");
  await page.fill('input[name="password"]', "salahbanget");
  await page.click('button[type="submit"]');
  await page.getByText("Email atau kata sandi salah").waitFor({ timeout: 15000 });
  ok(true, "Login dengan password salah menampilkan error yang jelas");

  await page.fill('input[name="email"]', "dosen@unesa.ac.id");
  await page.fill('input[name="password"]', "Demo123!");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  await page.waitForLoadState("networkidle");
  ok((await page.locator("body").innerText()).includes("Bagus Wicaksono"), "Login dosen berhasil dan nama tampil di header");

  await page.goto(`${base}/admin`, { waitUntil: "networkidle" });
  ok(page.url().includes("/akses-ditolak"), "Dosen tidak dapat membuka ruang admin");
  await page.goto(`${base}/security`, { waitUntil: "networkidle" });
  ok(page.url().includes("/akses-ditolak"), "Dosen tidak dapat membuka ruang security");

  await page.goto(`${base}/akun`, { waitUntil: "networkidle" });
  const nameInput = page.locator('input[name="full_name"]');
  await nameInput.fill("Bagus Wicaksono Uji");
  await page.locator('input[name="phone"]').fill("081299990000");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await page.waitForURL(/ok=Profil/, { timeout: 20000 });
  ok((await page.locator("body").innerText()).includes("Bagus Wicaksono Uji"), "Update profil tersimpan dan tampil");
  await page.locator('input[name="full_name"]').fill("Bagus Wicaksono");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await page.waitForURL(/ok=Profil/, { timeout: 20000 });
  ok(true, "Nama profil dikembalikan ke data awal");

  await page.getByRole("button", { name: "Keluar dari akun" }).click();
  await page.waitForURL(`${base}/`, { timeout: 20000 });
  await page.waitForLoadState("networkidle");
  ok((await page.locator("body").innerText()).includes("Masuk dengan SSO"), "Logout mengembalikan header ke tamu");
  await context.close();
}

// ================= C. REGISTER AKUN BARU =================
{
  const { context, page } = await newPage();
  await page.goto(`${base}/daftar`, { waitUntil: "networkidle" });
  await page.fill('input[name="full_name"]', "Mahasiswa Uji");
  await page.fill('input[name="email"]', `uji${stamp}@gmail.com`);
  await page.fill('input[name="password"]', "Demo123!");
  await page.getByRole("checkbox").last().check();
  await page.getByRole("button", { name: "Buat akun" }).click();
  await page.getByText("Gunakan email kampus UNESA").waitFor({ timeout: 15000 });
  ok(true, "Registrasi dengan Gmail ditolak");

  await page.fill('input[name="email"]', `uji${stamp}@mhs.unesa.ac.id`);
  await page.getByRole("button", { name: "Buat akun" }).click();
  await page.waitForURL(/\/login\?registered=1/, { timeout: 30000 });
  await page.getByText("Akun berhasil dibuat. Silakan masuk", { exact: false }).waitFor({ timeout: 15000 });
  ok(true, "Registrasi email kampus berhasil dan diarahkan ke halaman login");
  await page.fill('input[name="email"]', `uji${stamp}@mhs.unesa.ac.id`);
  await page.fill('input[name="password"]', "Demo123!");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  await page.waitForLoadState("networkidle");
  ok((await page.locator("body").innerText()).includes("Mahasiswa Uji"), "Login akun baru berhasil dan nama tampil");
  await page.goto(`${base}/riwayat`, { waitUntil: "networkidle" });
  const t = await page.locator("body").innerText();
  ok(t.includes("Belum ada laporan"), "Riwayat pengguna baru menampilkan empty state");
  await page.goto(`${base}/akun`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Keluar dari akun" }).click();
  await page.waitForURL(`${base}/`, { timeout: 20000 });
  await context.close();
}

// ================= D. RINA: FOUND WIZARD -> ADMIN APPROVE -> MATCH =================
const rina = await newPage();
{
  const { page } = rina;
  await login(page, "rina@mhs.unesa.ac.id", "Demo123!");
  await page.goto(`${base}/lapor/temuan`, { waitUntil: "networkidle" });
  await page.locator("select").first().selectOption("1");
  await page.getByPlaceholder("Contoh: Botol minum biru").fill(foundTitle);
  await page.getByPlaceholder("Contoh: Honda, Apple, atau tidak diketahui").fill("Uji");
  await page.getByPlaceholder("Warna, bahan, kondisi, dan ciri umum yang terlihat.").fill(
    "Dompet lipat hitam ditemukan di area meja baca perpustakaan pusat kampus.",
  );
  await page.getByRole("button", { name: /Lanjutkan/ }).click();
  await page.waitForTimeout(300);
  await page.locator("select").nth(1).selectOption("Perpustakaan Pusat");
  await page.getByPlaceholder("Contoh: Area meja baca lantai 1").fill("Meja uji temuan");
  await page.locator('input[type="date"]').fill("2026-12-03");
  await page.locator('input[type="time"]').fill("10:00");
  await page.getByPlaceholder("Contoh: A-03").fill("A-09");
  await page.getByRole("button", { name: /Lanjutkan/ }).click();
  await page.waitForTimeout(300);
  await page.locator('input[type="file"]').setInputFiles("public/images/items/wallet.jpg");
  await page.getByText("Ganti foto").waitFor({ timeout: 20000 });
  await page.getByPlaceholder("Tuliskan ciri yang hanya diketahui pemilik.").fill("Ada jahitan kecil di bagian dalam dan kartu nama.");
  await page.getByPlaceholder("Nama sesuai identitas").fill("Rina");
  await page.getByPlaceholder("08xxxxxxxxxx").fill("081234567123");
  await page.getByRole("checkbox").last().check();
  await page.getByRole("button", { name: /Kirim laporan/ }).click();
  await page.waitForURL(/\/lapor\/sukses\//, { timeout: 30000 });
  ok((await page.locator("body").innerText()).includes("laporanmu diterima"), "Wizard lapor temuan berhasil dikirim");
}

const [foundRow] = await rest(
  `reports?title=eq.${encodeURIComponent(foundTitle)}&select=id,code,moderation_status,item_status,storage_location,photo_url,type`,
);
ok(Boolean(foundRow), "Laporan temuan tersimpan di database");
ok(foundRow.moderation_status === "pending", "Laporan temuan berstatus Menunggu moderasi");
ok(foundRow.item_status === "stored", "Laporan temuan dengan serah ke pos berstatus Disimpan");
ok(foundRow.storage_location === "Pos Security Ketintang • A-09", "Lokasi penyimpanan temuan tercatat");
ok(foundRow.photo_url.includes("/storage/v1/object/public/report-photos/"), "Foto laporan terunggah ke Supabase Storage");

const admin = await newPage();
{
  const { page } = admin;
  await login(page, "admin@unesa.ac.id", "Demo123!");
  await page.goto(`${base}/admin`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: new RegExp(foundTitle) }).click();
  await page.getByRole("heading", { name: new RegExp(foundTitle) }).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /Setujui & tayangkan/ }).click();
  await page.waitForURL(/ok=approved/, { timeout: 20000 });
  await page.getByText("Laporan disetujui dan tayang di katalog", { exact: false }).waitFor({ timeout: 15000 });
  const t = await page.locator("body").innerText();
  ok(t.includes("rekomendasi kecocokan dibuat"), "Approval laporan temuan membuat rekomendasi kecocokan");

  await page.goto(`${base}/laporan/00000000-0000-4000-8000-000000000262/rekomendasi`, { waitUntil: "networkidle" });
  const r = await page.locator("body").innerText();
  ok(r.includes(foundTitle) && r.includes("mirip"), "Halaman rekomendasi menampilkan temuan yang cocok dengan skor");

  await page.goto(`${base}/admin/rekap`, { waitUntil: "networkidle" });
  ok((await page.locator("body").innerText()).includes("Rekapitulasi & ekspor"), "Halaman rekapitulasi admin terbuka");
  await page.getByRole("button", { name: /Ekspor PDF/ }).click();
  await page.getByText("Laporan siap diekspor").waitFor({ timeout: 10000 });
  await page.getByRole("button", { name: "Batal" }).click();
  ok(true, "Dialog ekspor PDF terbuka dan bisa ditutup");
  await page.locator('select[name="type"]').selectOption("found");
  await page.getByRole("button", { name: "Terapkan filter" }).click();
  await page.waitForURL(/type=found/, { timeout: 15000 });
  ok((await page.locator("body").innerText()).includes("Temuan"), "Filter rekap berdasarkan jenis laporan berfungsi");

  await page.goto(`${base}/admin/audit`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /Setujui moderasi/ }).first().click();
  await page.waitForURL(/log=/, { timeout: 15000 });
  const a = await page.locator("body").innerText();
  ok(a.includes("Rincian entri") && a.includes("Setujui moderasi"), "Log audit dapat difilter dan detail entri tampil");
}
ok(
  Boolean(
    (
      await rest(
        `matches?lost_report_id=eq.00000000-0000-4000-8000-000000000262&found_report_id=eq.${foundRow.id}&select=score,reasons`,
      )
    )[0],
  ),
  "Matching otomatis menyimpan pasangan LP-0262 dengan temuan baru",
);

fs.writeFileSync(`${out}/full-a-log.txt`, logs.join("\n"));
fs.writeFileSync(`${out}/full-a-errors.txt`, errors.join("\n"));
console.log(logs.join("\n"));
console.log(`\nERRORS: ${errors.length}`);
if (errors.length) console.log(errors.join("\n"));
await rina.context.close();
await admin.context.close();
await browser.close();
