import sharp from "sharp";

export type AssessmentLevel = "match" | "partial" | "mismatch" | "unknown";

export type ClaimAssessment = {
  level: AssessmentLevel;
  score: number;
  label: string;
  detail: string;
};

const STOPWORDS = new Set([
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "ada",
  "dengan",
  "atau",
  "pada",
  "untuk",
  "saya",
  "ini",
  "itu",
  "sebuah",
  "adalah",
  "merupakan",
  "juga",
  "akan",
  "sudah",
  "telah",
  "bisa",
  "dapat",
  "oleh",
  "karena",
  "agar",
  "sebagai",
  "saat",
  "ketika",
  "warna",
  "milik",
  "punya",
  "nama",
  "the",
  "a",
  "an",
  "of",
  "is",
  "in",
  "and",
  "or",
  "to",
]);

function stem(token: string) {
  if (token.length > 5 && token.endsWith("nya")) return token.slice(0, -3);
  return token;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .map(stem)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

/**
 * Menilai kecocokan jawaban pengklaim dengan jawaban acuan penemu memakai
 * kemiripan token (Dice + cakupan token acuan). Bukan penilaian AI.
 */
export function assessAnswer(reference: string, answer: string): ClaimAssessment {
  const refTokens = new Set(tokenize(reference));
  const ansTokens = new Set(tokenize(answer));

  if (!refTokens.size || !ansTokens.size) {
    return {
      level: "mismatch",
      score: 0,
      label: "Ciri khusus tidak sesuai",
      detail: "Jawaban tidak dapat dibandingkan dengan jawaban acuan penemu.",
    };
  }

  let shared = 0;
  for (const token of refTokens) {
    if (ansTokens.has(token)) shared += 1;
  }

  const dice = (2 * shared) / (refTokens.size + ansTokens.size);
  const coverage = shared / refTokens.size;
  const score = Math.round(Math.max(dice, coverage * 0.85) * 100);

  if (score >= 70) {
    return {
      level: "match",
      score,
      label: "Ciri khusus sesuai",
      detail: `Kecocokan jawaban ${score}% dengan jawaban acuan penemu.`,
    };
  }
  if (score >= 45) {
    return {
      level: "partial",
      score,
      label: "Ciri khusus sebagian cocok — perlu pemeriksaan manual",
      detail: `Kecocokan jawaban ${score}% dengan jawaban acuan penemu.`,
    };
  }
  return {
    level: "mismatch",
    score,
    label: "Ciri khusus tidak sesuai",
    detail: `Jawaban pengklaim tidak cocok dengan jawaban acuan penemu (kecocokan ${score}%).`,
  };
}

function absoluteUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return url;
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return new URL(url, base).toString();
}

async function dhash(url: string): Promise<string | null> {
  try {
    const res = await fetch(absoluteUrl(url), {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    const raw = await sharp(buffer, { limitInputPixels: 25_000_000 })
      .resize(9, 8, { fit: "fill" })
      .greyscale()
      .raw()
      .toBuffer();
    if (raw.length < 72) return null;
    let bits = "";
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        bits += raw[y * 9 + x] > raw[y * 9 + x + 1] ? "1" : "0";
      }
    }
    return bits;
  } catch {
    return null;
  }
}

/**
 * Membandingkan kemiripan visual bukti klaim dengan foto barang di katalog
 * memakai perceptual difference hash (dHash). Bukti seperti nota/KTM memang
 * dapat berbeda dari foto barang, sehingga hasil tetap perlu verifikasi manual.
 */
export async function assessEvidence(
  reportPhotoUrl: string,
  evidenceUrl: string,
): Promise<ClaimAssessment> {
  const unknown: ClaimAssessment = {
    level: "unknown",
    score: 0,
    label: "Bukti terunggah — periksa kesesuaian secara manual",
    detail: "Kemiripan visual tidak dapat dihitung otomatis.",
  };
  if (!reportPhotoUrl || !evidenceUrl) return unknown;

  const [reportHash, evidenceHash] = await Promise.all([
    dhash(reportPhotoUrl),
    dhash(evidenceUrl),
  ]);
  if (!reportHash || !evidenceHash) return unknown;

  let distance = 0;
  for (let i = 0; i < 64; i += 1) {
    if (reportHash[i] !== evidenceHash[i]) distance += 1;
  }
  const score = Math.max(0, 100 - Math.round((distance / 64) * 100));

  if (score >= 85) {
    return {
      level: "match",
      score,
      label: "Bukti visual mirip dengan foto barang",
      detail: `Kemiripan visual ${score}%. Tetap periksa detail bukti secara manual.`,
    };
  }
  if (score >= 70) {
    return {
      level: "partial",
      score,
      label: "Kemiripan bukti sedang — periksa manual",
      detail: `Kemiripan visual ${score}% dengan foto barang di katalog.`,
    };
  }
  return {
    level: "mismatch",
    score,
    label: "Bukti tidak mirip dengan foto barang",
    detail: `Kemiripan visual hanya ${score}%. Periksa manual; bukti seperti nota atau KTM memang bisa berbeda dari foto barang.`,
  };
}
