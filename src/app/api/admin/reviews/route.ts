import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { productReviews, products, uploadedFiles } from "@/db/schema";

export const dynamic = "force-dynamic";

async function isAdmin(request: NextRequest) {
  const token = request.cookies.get("admin_token")?.value;
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret || secret.length < 32) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

const fail = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

export async function GET(request: NextRequest) {
  if (!(await isAdmin(request))) return fail("خاصك تدخل للحساب", 401);
  try {
    const productList = await db.select({ id: products.id, name: products.name, nameAr: products.nameAr }).from(products);
    const reviews = await db.select().from(productReviews).orderBy(desc(productReviews.id));
    return NextResponse.json({ success: true, products: productList, reviews });
  } catch (error) {
    console.error("Reviews fetch failed:", error);
    return fail("تعذر تحميل التقييمات. تأكد من جدول product_reviews", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin(request))) return fail("خاصك تدخل للحساب", 401);
  try {
    const body = await request.json();
    const productId = Number(body.productId);
    const imageUrl = String(body.imageUrl || "");
    if (!Number.isInteger(productId) || productId <= 0 || !imageUrl.startsWith("/api/uploads/"))
      return fail("اختار المنتج والصورة", 400);
    await db.insert(productReviews).values({ productId, imageUrl });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Review create failed:", error);
    return fail("تعذر حفظ الصورة", 500);
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdmin(request))) return fail("خاصك تدخل للحساب", 401);
  try {
    const id = Number(new URL(request.url).searchParams.get("id"));
    if (!id) return fail("ID required", 400);
    const [review] = await db.select().from(productReviews).where(eq(productReviews.id, id));
    if (review) {
      await db.delete(productReviews).where(eq(productReviews.id, id));
      const filename = review.imageUrl.split("/").pop();
      if (filename) await db.delete(uploadedFiles).where(eq(uploadedFiles.filename, filename));
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Review delete failed:", error);
    return fail("تعذر مسح الصورة", 500);
  }
}
