import { NextResponse } from "next/server";
import { pool } from "@/db";
export const dynamic = "force-dynamic";
export async function GET() {
  try { const c = await pool.getConnection(); try { await c.ping(); } finally { c.release(); } return NextResponse.json({ ok: true, database: "mysql" }); }
  catch (error) { console.error("Database health check failed", error); return NextResponse.json({ ok: false, database: "mysql" }, { status: 503 }); }
}
