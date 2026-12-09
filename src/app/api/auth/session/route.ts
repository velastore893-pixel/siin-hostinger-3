import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret || secret.length < 32) return NextResponse.json({ authenticated: false });
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return NextResponse.json({ authenticated: true, user: { id: Number(payload.sub), email: payload.email, name: payload.name || "", role: payload.role || "admin" } });
  } catch { return NextResponse.json({ authenticated: false }); }
}
