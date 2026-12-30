import { open, readFile, stat } from "fs/promises";
import { basename, extname, join } from "path";

export const dynamic = "force-dynamic";

const contentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};

async function serveUpload(request: Request, filename: string, headOnly = false) {
  const safeName = basename(filename);
  const extension = extname(safeName).toLowerCase();
  const mime = contentTypes[extension];

  if (safeName !== filename || !mime) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = join(process.cwd(), "public", "uploads", safeName);

  try {
    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      return new Response("Not found", { status: 404 });
    }

    const totalSize = fileStat.size;
    const rangeHeader = request.headers.get("range");
    const baseHeaders: Record<string, string> = {
      "Content-Type": mime,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    };

    if (headOnly) {
      return new Response(null, {
        status: 200,
        headers: {
          ...baseHeaders,
          "Content-Length": String(totalSize),
        },
      });
    }

    if (rangeHeader && rangeHeader.startsWith("bytes=")) {
      const [startRaw, endRaw] = rangeHeader.replace(/^bytes=/, "").split("-");
      const start = startRaw ? Number.parseInt(startRaw, 10) : 0;
      const end = endRaw ? Number.parseInt(endRaw, 10) : totalSize - 1;

      if (
        Number.isNaN(start) ||
        Number.isNaN(end) ||
        start < 0 ||
        end >= totalSize ||
        start > end
      ) {
        return new Response("Range Not Satisfiable", {
          status: 416,
          headers: {
            "Content-Range": `bytes */${totalSize}`,
          },
        });
      }

      const chunkSize = end - start + 1;
      const handle = await open(filePath, "r");
      try {
        const buffer = Buffer.allocUnsafe(chunkSize);
        await handle.read(buffer, 0, chunkSize, start);
        return new Response(new Uint8Array(buffer), {
          status: 206,
          headers: {
            ...baseHeaders,
            "Content-Range": `bytes ${start}-${end}/${totalSize}`,
            "Content-Length": String(chunkSize),
          },
        });
      } finally {
        await handle.close();
      }
    }

    const file = await readFile(filePath);
    return new Response(new Uint8Array(file), {
      status: 200,
      headers: {
        ...baseHeaders,
        "Content-Length": String(totalSize),
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  return serveUpload(request, filename, false);
}

export async function HEAD(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  return serveUpload(request, filename, true);
}
