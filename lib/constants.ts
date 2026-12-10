export const SITE_NAME = "UNESA Find & Return";
export const SIMULATION_BANNER =
  "SIMULASI • Barang dan informasi pada aplikasi ini adalah data demo, bukan data operasional.";

export const CAMPUSES = ["Kampus Ketintang", "Kampus Lidah Wetan"] as const;

export const STORAGE_POINTS = [
  "Pos Security Ketintang",
  "Pos Security Lidah Wetan",
] as const;

export const DEMO_ACCOUNTS = [
  {
    label: "Mahasiswa",
    name: "Rina Amelia",
    email: "rina@mhs.unesa.ac.id",
    password: "Demo123!",
  },
  {
    label: "Security",
    name: "Petugas Shift Pagi",
    email: "security@unesa.ac.id",
    password: "Demo123!",
  },
  {
    label: "Admin",
    name: "Admin Kampus",
    email: "admin@unesa.ac.id",
    password: "Demo123!",
  },
];

export const ROLE_LABEL: Record<string, string> = {
  mahasiswa: "Mahasiswa",
  dosen: "Dosen",
  staf: "Staf",
  security: "Security",
  admin: "Admin",
};

export const MODERATION_LABEL: Record<string, string> = {
  pending: "Menunggu moderasi",
  published: "Tayang",
  rejected: "Ditolak",
};

export const ITEM_LABEL: Record<string, string> = {
  with_finder: "Dengan penemu",
  stored: "Disimpan",
  claimed: "Diklaim",
  returned: "Diserahkan",
  archived: "Diarsipkan",
};

export const CLAIM_LABEL: Record<string, string> = {
  pending: "Menunggu verifikasi",
  approved: "Klaim disetujui",
  rejected: "Klaim ditolak",
  cancelled: "Dibatalkan",
};

export const NOTIFICATION_STYLE: Record<
  string,
  { tone: "blue" | "green" | "red" | "amber"; icon: string }
> = {
  match: { tone: "blue", icon: "sparkles" },
  report_approved: { tone: "green", icon: "check" },
  report_rejected: { tone: "red", icon: "alert" },
  claim_submitted: { tone: "amber", icon: "clock" },
  claim_approved: { tone: "green", icon: "check" },
  claim_rejected: { tone: "red", icon: "alert" },
  item_returned: { tone: "green", icon: "package" },
  system: { tone: "blue", icon: "bell" },
};

export const CLAIM_REJECT_TEMPLATES = [
  "Bukti kepemilikan belum cukup.",
  "Ciri khusus tidak sesuai dengan data penemu.",
  "Foto bukti tidak jelas atau tidak terbaca.",
  "Barang telah diklaim oleh pengguna lain.",
];

export const MODERATION_REJECT_TEMPLATES = [
  "Deskripsi kurang lengkap. Tambahkan merek atau ciri umum.",
  "Foto tidak jelas atau tidak sesuai dengan barang.",
  "Lokasi dan waktu belum valid.",
  "Laporan terindikasi duplikat atau spam.",
  "Informasi memuat data pribadi yang tidak boleh tampil publik.",
];
