import { NextResponse } from "next/server";
import { Client } from "pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  const expected = process.env.BOOTSTRAP_TOKEN;
  if (!expected || request.headers.get("x-bootstrap-token") !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let sql = "";
  try {
    const body = (await request.json()) as { sql?: string };
    sql = body.sql ?? "";
  } catch {
    return NextResponse.json({ error: "Body harus JSON { sql }" }, { status: 400 });
  }
  if (!sql.trim()) return NextResponse.json({ error: "SQL kosong" }, { status: 400 });

  const candidates = [process.env.POSTGRES_URL, process.env.POSTGRES_URL_NON_POOLING].filter(
    Boolean,
  ) as string[];
  if (!candidates.length) {
    return NextResponse.json({ error: "POSTGRES_URL tidak tersedia" }, { status: 500 });
  }

  let lastError: unknown = null;
  for (const connectionString of candidates) {
    const cleaned = connectionString
      .replace(/([?&])sslmode=[^&]*/g, "$1")
      .replace(/[?&]$/, "");
    const client = new Client({
      connectionString: cleaned,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
      statement_timeout: 50000,
    });
    try {
      await client.connect();
      const result = await client.query(sql);
      await client.end();
      return NextResponse.json({
        ok: true,
        statements: Array.isArray(result)
          ? result.map((r) => ({ command: r.command, rowCount: r.rowCount }))
          : [{ command: result.command, rowCount: result.rowCount }],
      });
    } catch (error) {
      lastError = error;
      try {
        await client.end();
      } catch {
        // ignore close error
      }
    }
  }

  return NextResponse.json(
    {
      error: lastError instanceof Error ? lastError.message : "Gagal koneksi database",
    },
    { status: 500 },
  );
}
