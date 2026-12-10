import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { buttonStyles } from "@/components/ui/button";

export const metadata = { title: "Syarat Layanan" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-[17px] font-bold text-navy">{title}</h2>
      <div className="mt-2 space-y-2 text-[13px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="container-page max-w-3xl pt-5 sm:pt-8">
      <PageHeader
        title="Syarat Layanan"
        description="Berlaku 10 Desember 2026. Dengan menggunakan UNESA Find & Return, Anda menyetujui ketentuan berikut."
      />

      <div className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <Section title="1. Layanan">
          <p>
            UNESA Find & Return adalah layanan web untuk melaporkan, mencari, mengklaim, dan
            menyerahkan barang hilang/temuan di lingkungan kampus UNESA. Layanan tidak menyediakan
            pengiriman barang ke luar kampus dan tidak memungut biaya klaim.
          </p>
        </Section>
        <Section title="2. Akun">
          <p>
            Akun hanya untuk civitas UNESA dengan email kampus resmi. Anda bertanggung jawab menjaga
            keamanan akun dan seluruh aktivitas yang dilakukan dengan akun tersebut. Akun tanpa peran
            yang sah dapat ditolak atau dinonaktifkan.
          </p>
        </Section>
        <Section title="3. Laporan dan moderasi">
          <p>
            Laporan harus benar, tidak menyesatkan, dan tidak memuat data pribadi sensitif di kolom
            publik. Laporan melalui moderasi sebelum tampil di katalog. Admin dapat menolak laporan
            dengan alasan yang tercatat.
          </p>
        </Section>
        <Section title="4. Klaim dan serah terima">
          <p>
            Klaim wajib disertai bukti kepemilikan. Keputusan ada pada security/admin berdasarkan
            kecocokan ciri khusus dan bukti. Pengklaim wajib membawa KTM/KTP asli saat mengambil
            barang. Klaim palsu dapat menyebabkan penolakan dan peninjauan akun.
          </p>
        </Section>
        <Section title="5. Larangan">
          <p>
            Dilarang mengunggah konten melanggar hukum, memalsukan identitas atau bukti, mengganggu
            layanan, mengambil data pribadi pihak lain, atau menggunakan layanan untuk tujuan
            komersial tanpa izin.
          </p>
        </Section>
        <Section title="6. Konten pengguna">
          <p>
            Anda tetap memiliki hak atas konten yang diunggah dan memberi izin kepada pengelola untuk
            menyimpan serta menampilkannya seperlunya dalam layanan. Konten sensitif hanya diakses
            petugas berwenang.
          </p>
        </Section>
        <Section title="7. Batas tanggung jawab">
          <p>
            Layanan disediakan sebagaimana adanya. Pengelola berupaya menjaga ketersediaan dan
            keamanan, tetapi tidak menjamin layanan bebas gangguan. Pengelola tidak bertanggung jawab
            atas kerugian yang timbul dari penggunaan di luar ketentuan atau dari tindakan pengguna
            lain yang melanggar hukum.
          </p>
        </Section>
        <Section title="8. Perubahan dan hukum yang berlaku">
          <p>
            Ketentuan dapat diperbarui dan versi terbaru berlaku sejak dipublikasikan. Layanan
            tunduk pada hukum Republik Indonesia, termasuk ketentuan perlindungan data pribadi yang
            berlaku.
          </p>
        </Section>
        <Section title="9. Kontak">
          <p>
            Pertanyaan tentang layanan dapat dikirim ke{" "}
            <a href="mailto:admin@unesa.ac.id" className="link">admin@unesa.ac.id</a>.
          </p>
        </Section>

        <div className="mt-7 flex flex-wrap gap-2 border-t border-line pt-5">
          <Link href="/privasi" className={buttonStyles({ variant: "soft" })}>
            Baca Kebijakan Privasi
          </Link>
          <Link href="/" className={buttonStyles({ variant: "outline" })}>
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
