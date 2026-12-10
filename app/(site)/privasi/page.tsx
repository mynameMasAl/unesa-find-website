import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { buttonStyles } from "@/components/ui/button";

export const metadata = { title: "Kebijakan Privasi" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-[17px] font-bold text-navy">{title}</h2>
      <div className="mt-2 space-y-2 text-[13px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="container-page max-w-3xl pt-5 sm:pt-8">
      <PageHeader
        title="Kebijakan Privasi"
        description="Berlaku 10 Desember 2026. Kebijakan ini menjelaskan data yang diproses UNESA Find & Return dan hak civitas atas data pribadinya."
      />

      <div className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <Section title="1. Data yang kami kumpulkan">
          <p>
            Nama, email kampus, peran (mahasiswa/dosen/staf/security/admin), nomor HP opsional,
            laporan barang hilang/temuan, foto barang, jawaban verifikasi, bukti klaim, riwayat
            status, dan catatan petugas. Kami juga mencatat log teknis seperti waktu akses dan
            tindakan penting untuk keamanan.
          </p>
        </Section>
        <Section title="2. Tujuan pemrosesan">
          <p>
            Data digunakan untuk memverifikasi akun kampus, menampilkan katalog, mencocokkan laporan
            hilang/temuan, memproses klaim, mengatur serah terima di pos security, mengirim
            notifikasi, serta menyusun rekap dan audit layanan.
          </p>
        </Section>
        <Section title="3. Data yang tampil publik">
          <p>
            Katalog publik hanya menampilkan informasi barang, kategori, lokasi, waktu, dan inisial
            pelapor. Nomor HP, email, jawaban verifikasi, dan bukti klaim tidak pernah ditampilkan
            kepada publik. Kontak penemu hanya dibuka kepada pengklaim setelah klaim disetujui
            security, sesuai izin penemu.
          </p>
        </Section>
        <Section title="4. Penyimpanan dan pihak ketiga">
          <p>
            Aplikasi menggunakan Supabase untuk basis data, autentikasi, dan penyimpanan berkas, serta
            Vercel untuk hosting aplikasi web. Data dapat diproses di luar Indonesia sesuai
            infrastruktur penyedia layanan. Kami tidak menjual data pribadi.
          </p>
        </Section>
        <Section title="5. Retensi dan penghapusan">
          <p>
            Laporan yang sudah diserahkan dapat diarsipkan otomatis setelah 30 hari. Log audit
            disimpan untuk keperluan keamanan dan evaluasi. Permintaan penghapusan data dapat
            diajukan kepada pengelola; data yang masih diperlukan untuk kewajiban audit atau
            penyelesaian sengketa dapat dipertahankan sesuai kebutuhan.
          </p>
        </Section>
        <Section title="6. Keamanan">
          <p>
            Kami menerapkan pembatasan akses berbasis peran, penyamaran kontak, penyimpanan bukti
            klaim secara privat, dan pencatatan akses ke data sensitif. Tetap jaga kerahasiaan akun
            dan segera laporkan aktivitas mencurigakan.
          </p>
        </Section>
        <Section title="7. Hak Anda">
          <p>
            Anda dapat meminta akses, perbaikan, atau penghapusan data, serta menarik persetujuan
            sejauh diizinkan hukum. Hubungi pengelola layanan di{" "}
            <a href="mailto:admin@unesa.ac.id" className="link">admin@unesa.ac.id</a>.
          </p>
        </Section>
        <Section title="8. Perubahan kebijakan">
          <p>
            Kebijakan ini dapat diperbarui. Versi terbaru selalu tersedia di halaman ini dan berlaku
            sejak tanggal pembaruan.
          </p>
        </Section>

        <div className="mt-7 flex flex-wrap gap-2 border-t border-line pt-5">
          <Link href="/syarat" className={buttonStyles({ variant: "soft" })}>
            Baca Syarat Layanan
          </Link>
          <Link href="/" className={buttonStyles({ variant: "outline" })}>
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
