import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
const ALLOWED = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ success: false, error: "Video file is required." }, { status: 400 });
    if (!ALLOWED.has(file.type)) return NextResponse.json({ success: false, error: "Unsupported video format." }, { status: 400 });
    if (file.size <= 0 || file.size > MAX_VIDEO_SIZE) return NextResponse.json({ success: false, error: "Video must be smaller than 100 MB." }, { status: 400 });
    const ext = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, "") || ".mp4";
    const filename = `video-${Date.now()}-${crypto.randomUUID()}${ext}`;
    const directory = path.join(process.cwd(), "public", "uploads", "videos");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
    return NextResponse.json({ success: true, filename, url: `/uploads/videos/${filename}` });
  } catch (error) {
    console.error("Local video upload failed", error);
    return NextResponse.json({ success: false, error: "Video upload failed." }, { status: 500 });
  }
}
