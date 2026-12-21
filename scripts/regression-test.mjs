// Regression test: reset filter katalog + penilaian verifikasi klaim.
// Jalankan dengan dev server & Supabase lokal aktif:
//   npm run test:regression
import { chromium } from "playwright-core";

const base = "http://localhost:3000";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY missing");

const restHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  "Content-Type": "application/json",
};

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const logs = [];
const errors = [];
const ok = (cond, msg) => {
  if (!cond) throw new Error(`ASSERT: ${msg}`);
  logs.push(`OK  ${msg}`);
};

const stamp = Date.now().toString().slice(-6);
const mismatchClaimId = `00000000-0000-4000-9000-${stamp.padStart(12, "0")}`;
const dashboardReportId = `00000000-0000-4000-8000-${stamp.padStart(12, "0")}`;
const dashboardTitle = `Botol uji dashboard ${stamp}`;
const todayWIB = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const yesterdayWIB = (() => {
  const d = new Date(`${todayWIB}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
})();
let createdClaim = false;
let createdDashboardReport = false;

try {
  // Laporan temuan yang dibuat hari ini dengan tanggal kejadian kemarin.
  const reportRes = await fetch("http://127.0.0.1:54321/rest/v1/reports", {
    method: "POST",
    headers: restHeaders,
    body: JSON.stringify({
      id: dashboardReportId,
      reporter_id: "11111111-1111-4111-8111-111111111111",
      reporter_display: "R. A.",
      type: "found",
      title: dashboardTitle,
      brand: "Uji",
      description: "Botol minum biru temuan diuji untuk daftar barang masuk hari ini.",
      category_id: 2,
      campus: "Kampus Ketintang",
      location_detail: "Meja uji dashboard",
      event_date: yesterdayWIB,
      event_time: "10:00:00",
      photo_url: "/images/items/bottle.jpg",
      moderation_status: "pending",
      item_status: "stored",
      storage_location: "Pos Security Ketintang • C-05",
      verification_question: "Apa warna tutup botol?",
    }),
  });
  if (!reportRes.ok) throw new Error(`Gagal membuat laporan uji dashboard: ${reportRes.status} ${await reportRes.text()}`);
  createdDashboardReport = true;

  // Klaim dengan jawaban acuan berbeda dan bukti foto yang berbeda dari foto barang.
  const insertRes = await fetch("http://127.0.0.1:54321/rest/v1/claims", {
    method: "POST",
    headers: restHeaders,
    body: JSON.stringify({
      id: mismatchClaimId,
      code: `KL-UJI-${stamp}`,
      report_id: "00000000-0000-4000-8000-000000000255",
      claimant_id: "11111111-1111-4111-8111-111111111111",
      answer: "Botol plastik warna hijau tanpa tutup dan tidak ada lensa.",
      evidence_url: "/images/items/bottle.jpg",
      evidence_name: "bukti-salah.jpg",
      note: "Klaim uji ketidakcocokan.",
      status: "pending",
    }),
  });
  if (!insertRes.ok) throw new Error(`Gagal membuat klaim uji: ${insertRes.status} ${await insertRes.text()}`);
  createdClaim = true;

  // ---------- 1. Reset filter katalog ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(e.message));

    const query =
      "category=dompet&location=Perpustakaan%20Pusat&status=stored&campus=Kampus%20Ketintang&date=2026-12-03";
    await page.goto(`${base}/katalog?${query}`, { waitUntil: "networkidle" });
    ok((await page.locator('select[name="category"]').inputValue()) === "dompet", "Filter kategori terisi dari URL");
    ok((await page.locator('select[name="location"]').inputValue()) === "Perpustakaan Pusat", "Filter lokasi terisi dari URL");

    await page.getByRole("link", { name: "Hapus semua filter" }).first().click();
    await page.waitForURL((u) => u.pathname === "/katalog" && u.search === "", { timeout: 15000 });
    await page.waitForTimeout(300);
    ok((await page.locator('select[name="category"]').inputValue()) === "", "Reset mengosongkan dropdown Kategori");
    ok((await page.locator('select[name="location"]').inputValue()) === "", "Reset mengosongkan dropdown Lokasi");
    ok((await page.locator('select[name="status"]').inputValue()) === "", "Reset mengosongkan dropdown Status");
    ok((await page.locator('select[name="campus"]').inputValue()) === "", "Reset mengosongkan dropdown Kampus");
    ok((await page.locator('input[name="date"]').inputValue()) === "", "Reset mengosongkan input Tanggal");

    await page.goto(`${base}/katalog?${query}`, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: /Kategori: Dompet/ }).click();
    await page.waitForURL((u) => !u.searchParams.has("category"), { timeout: 15000 });
    await page.waitForTimeout(300);
    ok((await page.locator('select[name="category"]').inputValue()) === "", "Hapus satu chip mengosongkan dropdown terkait");
    ok((await page.locator('select[name="campus"]').inputValue()) === "Kampus Ketintang", "Filter lain tetap terisi saat satu chip dihapus");

    const dateStyle = await page.locator('input[name="date"]').evaluate((el) => {
      const cs = getComputedStyle(el);
      return { width: el.getBoundingClientRect().width, paddingRight: parseFloat(cs.paddingRight) };
    });
    ok(dateStyle.width >= 165 && dateStyle.paddingRight <= 16, "Input tanggal katalog cukup lebar dan tidak tertindih ikon");
    await page.goto(`${base}/katalog`, { waitUntil: "networkidle" });
    ok((await page.getByRole("link", { name: /Lapor barang/ }).first().getAttribute("href")) === "/lapor/temuan", "Tab temuan: Lapor barang mengarah ke form temuan");
    await page.goto(`${base}/katalog?tab=hilang`, { waitUntil: "networkidle" });
    ok((await page.getByRole("link", { name: /Lapor barang/ }).first().getAttribute("href")) === "/lapor/hilang", "Tab hilang: Lapor barang mengarah ke form hilang");

    await page.goto(`${base}/katalog/00000000-0000-4000-8000-000000000359`, { waitUntil: "networkidle" });
    const lostBody = await page.locator("body").innerText();
    ok(lostBody.includes("Menemukan barang ini?") && !lostBody.includes("Buat laporan kehilangan"), "Detail barang hilang mengarahkan penemu, bukan membuat laporan kehilangan");
    ok((await page.getByRole("link", { name: /Laporkan sebagai temuan/ }).getAttribute("href")) === "/lapor/temuan", "Tombol penemu di detail barang hilang menuju form temuan");
    await page.goto(base + "/", { waitUntil: "networkidle" });
    ok((await page.getByRole("link", { name: /Riwayat aktivitas/ }).first().getAttribute("href")) === "/riwayat", "Beranda memiliki tombol Riwayat aktivitas");
    await ctx.close();
  }

  // ---------- 2. Verifikasi klaim ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto(`${base}/login`, { waitUntil: "networkidle" });
    await page.fill('input[name="email"]', "security@unesa.ac.id");
    await page.fill('input[name="password"]', "Demo123!");
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

    await page.goto(`${base}/security`, { waitUntil: "networkidle" });
    const dashboardBody = await page.locator("body").innerText();
    ok(dashboardBody.includes(dashboardTitle), "Dasbor security menampilkan laporan temuan hari ini meski tanggal kejadian kemarin");
    ok(dashboardBody.includes("C-05"), "Lokasi penyimpanan laporan baru tampil di barang masuk hari ini");

    // Klaim tidak cocok
    await page.goto(`${base}/security/klaim/${mismatchClaimId}`, { waitUntil: "networkidle" });
    let body = await page.locator("body").innerText();
    ok(body.includes("Ciri khusus tidak sesuai"), "Jawaban tidak cocok dinilai tidak sesuai");
    ok(!body.includes("Ciri khusus sesuai"), "Jawaban tidak cocok tidak diberi label sesuai");
    ok(body.includes("Bukti tidak mirip dengan foto barang"), "Bukti berbeda dinilai tidak mirip");
    ok(body.includes("Jawaban atau bukti pengklaim belum cocok dengan data penemu"), "Peringatan ketidakcocokan tampil");
    await page.getByRole("button", { name: /Setujui klaim/ }).click();
    let note = await page.locator("#approve-note").inputValue();
    ok(note.includes("Perlu pemeriksaan manual"), "Catatan setujui tidak menyatakan cocok untuk klaim tidak cocok");
    await page.getByRole("button", { name: "Batal" }).click();

    // Klaim cocok (data seed)
    await page.goto(`${base}/security/klaim/00000000-0000-4000-9000-000000000048`, { waitUntil: "networkidle" });
    body = await page.locator("body").innerText();
    ok(body.includes("Ciri khusus sesuai"), "Jawaban cocok dinilai sesuai");
    ok(body.includes("Bukti visual mirip dengan foto barang"), "Bukti cocok dinilai mirip");
    ok(!body.includes("Jawaban atau bukti pengklaim belum cocok"), "Klaim cocok tidak menampilkan peringatan ketidakcocokan");
    await page.getByRole("button", { name: /Setujui klaim/ }).click();
    note = await page.locator("#approve-note").inputValue();
    ok(note.includes("Ciri khusus dan bukti cocok"), "Catatan setujui menyatakan cocok untuk klaim yang cocok");
    await page.getByRole("button", { name: "Batal" }).click();
    await ctx.close();
  }

  // ---------- 3. Rekapitulasi: validasi rentang tanggal & modal ekspor ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto(`${base}/login`, { waitUntil: "networkidle" });
    await page.fill('input[name="email"]', "admin@unesa.ac.id");
    await page.fill('input[name="password"]', "Demo123!");
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => u.pathname.startsWith("/admin"), { timeout: 30000 });

    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    await page.goto(`${base}/admin/rekap`, { waitUntil: "networkidle" });
    ok((await page.locator('input[name="dateFrom"]').getAttribute("max")) === today, "Rekap: tanggal awal dibatasi maksimal hari ini");
    ok((await page.locator('input[name="dateTo"]').getAttribute("max")) === today, "Rekap: tanggal akhir dibatasi maksimal hari ini");

    async function applyRange(from, to) {
      await page.goto(`${base}/admin/rekap`, { waitUntil: "networkidle" });
      await page.locator('input[name="dateFrom"]').fill(from);
      await page.locator('input[name="dateTo"]').fill(to);
      await page.getByRole("button", { name: "Terapkan filter" }).click();
      await page.waitForURL(/\/admin\/rekap\?/, { timeout: 15000 });
      await page.waitForLoadState("networkidle");
      return page.locator("body").innerText();
    }

    ok((await applyRange("2026-12-25", "2026-12-20")).includes("Rentang tanggal tidak valid."), "Rekap: tanggal awal masa depan + akhir hari ini ditolak");
    ok((await applyRange("", "2026-12-20")).includes("Rentang tanggal tidak valid."), "Rekap: tanggal awal kosong ditolak");
    ok((await applyRange("2026-12-20", "")).includes("Rentang tanggal tidak valid."), "Rekap: tanggal akhir kosong ditolak");
    const validBody = await applyRange("2026-12-01", "2026-12-20");
    ok(!validBody.includes("Rentang tanggal tidak valid.") && validBody.includes("Pratinjau data laporan"), "Rekap: rentang tanggal valid tetap berfungsi");

    await page.goto(`${base}/admin/rekap`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Ekspor PDF", exact: true }).click();
    const dialog = page.locator('[role="dialog"]');
    await dialog.waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
    const box = await dialog.boundingBox();
    const vp = await page.evaluate(() => ({ ih: window.innerHeight, iw: window.innerWidth }));
    ok(box && box.x >= -1 && box.y >= -1 && box.x + box.width <= vp.iw + 1 && box.y + box.height <= vp.ih + 1, "Modal ekspor terlihat penuh di viewport 1280x720");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached", timeout: 5000 });
    await ctx.close();
  }
} finally {
  if (createdClaim) {
    await fetch(`http://127.0.0.1:54321/rest/v1/claims?id=eq.${mismatchClaimId}`, {
      method: "DELETE",
      headers: restHeaders,
    }).catch(() => {});
  }
  if (createdDashboardReport) {
    await fetch(`http://127.0.0.1:54321/rest/v1/reports?id=eq.${dashboardReportId}`, {
      method: "DELETE",
      headers: restHeaders,
    }).catch(() => {});
  }
  await browser.close();
}

console.log(logs.join("\n"));
console.log("ERRORS:", errors.length, errors.join(" | "));
if (errors.length) process.exitCode = 1;
