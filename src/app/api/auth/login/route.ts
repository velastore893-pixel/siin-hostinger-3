import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";

export const dynamic = "force-dynamic";
const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return new TextEncoder().encode(value);
};

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ success: false, error: "البريد الإلكتروني وكلمة المرور مطلوبان" }, { status: 400 });
    const [account] = await db.select().from(adminUsers).where(eq(adminUsers.email, String(email).trim().toLowerCase())).limit(1);
    if (!account || !account.isActive || !(await bcrypt.compare(String(password), account.password))) {
      return NextResponse.json({ success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" }, { status: 401 });
    }
    const token = await new SignJWT({ email: account.email, name: account.name, role: account.role || "admin" })
      .setProtectedHeader({ alg: "HS256" }).setSubject(String(account.id)).setIssuedAt().setExpirationTime("7d").sign(secret());
    const response = NextResponse.json({ success: true, user: { id: account.id, email: account.email, name: account.name, role: account.role || "admin" } });
    response.cookies.set("admin_token", token, { httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", maxAge: 604800, path: "/" });
    return response;
  } catch (error) {
    console.error("Login error", error);
    return NextResponse.json({ success: false, error: "خطأ في الخادم. تحقق من إعدادات الدخول." }, { status: 500 });
  }
}
