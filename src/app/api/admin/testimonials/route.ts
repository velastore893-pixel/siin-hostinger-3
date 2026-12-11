import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { productReviews } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export async function GET() {
  try {
    const allReviews = await db
      .select()
      .from(productReviews)
      .orderBy(asc(productReviews.sortOrder));

    return NextResponse.json(
      { testimonials: allReviews },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET product reviews error:", error);

    return NextResponse.json(
      {
        testimonials: [],
        error: getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const productId = Number(body.productId);
    const imageUrl = String(body.imageUrl || "").trim();

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { success: false, error: "Valid product ID required" },
        { status: 400 }
      );
    }

    if (!imageUrl) {
      return NextResponse.json(
        { success: false, error: "Review image required" },
        { status: 400 }
      );
    }

    await db.insert(productReviews).values({
      productId,
      imageUrl,
      isActive: body.isActive !== false,
      sortOrder: Number(body.sortOrder) || 0,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST product review error:", error);

    return NextResponse.json(
      {
        success: false,
        error: getErrorMessage(error),
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, error: "Valid ID required" },
        { status: 400 }
      );
    }

    const updateData: {
      productId?: number;
      imageUrl?: string;
      isActive?: boolean;
      sortOrder?: number;
    } = {};

    if (body.productId !== undefined) {
      const productId = Number(body.productId);

      if (!Number.isInteger(productId) || productId <= 0) {
        return NextResponse.json(
          { success: false, error: "Valid product ID required" },
          { status: 400 }
        );
      }

      updateData.productId = productId;
    }

    if (body.imageUrl !== undefined) {
      const imageUrl = String(body.imageUrl).trim();

      if (!imageUrl) {
        return NextResponse.json(
          { success: false, error: "Review image required" },
          { status: 400 }
        );
      }

      updateData.imageUrl = imageUrl;
    }

    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive);
    }

    if (body.sortOrder !== undefined) {
      updateData.sortOrder = Number(body.sortOrder) || 0;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No changes provided" },
        { status: 400 }
      );
    }

    await db
      .update(productReviews)
      .set(updateData)
      .where(eq(productReviews.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT product review error:", error);

    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, error: "Valid ID required" },
        { status: 400 }
      );
    }

    await db
      .delete(productReviews)
      .where(eq(productReviews.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE product review error:", error);

    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
