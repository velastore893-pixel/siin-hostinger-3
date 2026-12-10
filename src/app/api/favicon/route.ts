
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { db } from "@/db";
import { storeSettings, uploadedFiles } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const rows = await db
      .select()
      .from(storeSettings)
      .where(
        inArray(storeSettings.key, ["favicon_url", "logo_url"])
      );

    const settings = Object.fromEntries(
      rows.map((item) => [item.key, item.value ?? ""])
    ) as Record<string, string>;

    const iconUrl = settings.favicon_url || settings.logo_url || "";

    if (!iconUrl) {
      return new NextResponse("Favicon not configured", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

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

      const commaIndex = file.data.indexOf(",");

      if (commaIndex === -1) {
        return new NextResponse("Invalid image data", {
          status: 500,
          headers: { "Cache-Control": "no-store" },
        });
      }

      const buffer = Buffer.from(
        file.data.slice(commaIndex + 1),
        "base64"
      );

      const etag = `"${createHash("sha256")
        .update(buffer)
        .digest("hex")}"`;

      const headers = {
        "Content-Type": file.mimeType || "image/png",
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-cache, must-revalidate",
        ETag: etag,
        "X-Content-Type-Options": "nosniff",
      };

      if (request.headers.get("if-none-match") === etag) {
        return new NextResponse(null, {
          status: 304,
          headers,
        });
      }

      return new NextResponse(buffer, { headers });
    }

    if (iconPath.protocol === "http:" || iconPath.protocol === "https:") {
      return NextResponse.redirect(iconPath.toString(), {
        status: 302,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    return new NextResponse("Invalid favicon URL", {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to load favicon:", error);

    return new NextResponse("Failed to load favicon", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

