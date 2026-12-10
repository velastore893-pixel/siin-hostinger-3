
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { storeSettings, uploadedFiles } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const rows = await db
      .select()
      .from(storeSettings)
      .where(
        inArray(storeSettings.key, [
          "favicon_url",
          "logo_url",
        ])
      );

    const settings = Object.fromEntries(
      rows.map((item) => [item.key, item.value ?? ""])
    ) as Record<string, string>;

    const iconUrl =
      settings.favicon_url ||
      settings.logo_url ||
      "";

    if (!iconUrl) {
      return new NextResponse("Favicon not configured", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    // Handle images stored in the uploaded_files table
    const iconPath = new URL(iconUrl, request.url);

    if (iconPath.pathname.startsWith("/api/uploads/")) {
      const filename = decodeURIComponent(
        iconPath.pathname.slice("/api/uploads/".length)
      );

      const [file] = await db
        .select()
        .from(uploadedFiles)
        .where(eq(uploadedFiles.filename, filename));

      if (!file?.data) {
        return new NextResponse("Favicon image not found", {
          status: 404,
          headers: { "Cache-Control": "no-store" },
        });
      }

      const dataUrl = file.data;
      const commaIndex = dataUrl.indexOf(",");

      if (commaIndex === -1) {
        return new NextResponse("Invalid image data", {
          status: 500,
        });
      }

      const buffer = Buffer.from(
        dataUrl.slice(commaIndex + 1),
        "base64"
      );

      return new NextResponse(buffer, {
        headers: {
          "Content-Type": file.mimeType || "image/png",
          "Content-Length": String(buffer.length),
          "Cache-Control": "no-store, max-age=0",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // Handle external image URLs
    if (iconPath.protocol === "http:" || iconPath.protocol === "https:") {
      return NextResponse.redirect(iconPath.toString(), {
        status: 302,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }

    return new NextResponse("Invalid favicon URL", {
      status: 400,
    });
  } catch (error) {
    console.error("Failed to load favicon:", error);

    return new NextResponse("Failed to load favicon", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

