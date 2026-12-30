import { mkdir, writeFile } from "fs/promises";
import { extname, join } from "path";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireDashboardUser } from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

const MAX_VIDEO_SIZE = 40 * 1024 * 1024; // 40MB

const ALLOWED_VIDEO_MIMES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const ALLOWED_VIDEO_EXTS = new Set(["mp4", "webm", "mov"]);

export async function POST(request: Request) {
  try {
    await requireDashboardUser();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const customName = String(formData.get("customName") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No video file uploaded." }, { status: 400 });
    }

    const rawExt = extname(file.name).replace(".", "").toLowerCase();
    const extFromMime = ALLOWED_VIDEO_MIMES[file.type];
    const ext = extFromMime || (ALLOWED_VIDEO_EXTS.has(rawExt) ? rawExt : "");

    if (!ext) {
      return NextResponse.json(
        { error: "Format video tidak didukung. Gunakan MP4 atau WebM." },
        { status: 400 }
      );
    }

    if (file.size > MAX_VIDEO_SIZE) {
      return NextResponse.json(
        { error: "Ukuran video melebihi batas maksimal 40MB." },
        { status: 413 }
      );
    }

    const baseToSanitize =
      customName || file.name.slice(0, file.name.lastIndexOf(".")) || file.name;
    const sanitizedBase = baseToSanitize
      .toLowerCase()
      .replace(/[^a-z0-9.-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const filename = `${Date.now()}-${sanitizedBase || "video"}.${ext}`;
    const uploadDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(join(uploadDir, filename), buffer);

    revalidatePath("/dashboard/media");

    return NextResponse.json({
      url: `/uploads/${filename}`,
      name: filename,
      size: file.size,
    });
  } catch (error) {
    console.error("Video upload failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengunggah video." },
      { status: 500 }
    );
  }
}
