import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getStorageDir } from "@/lib/server-storage";
import { ALLOWED_VIDEO_EXTENSIONS } from "@/lib/video-feed-contract";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ filename: string }>;
}

export async function GET(
  req: Request,
  context: RouteContext
): Promise<Response> {
  try {
    const { filename } = await context.params;
    if (
      !filename ||
      filename.includes("..") ||
      filename.includes("/") ||
      filename.includes("\\")
    ) {
      return NextResponse.json({ error: "Недійсне ім'я файлу." }, { status: 400 });
    }

    const safeName = path.basename(filename);
    const ext = path.extname(safeName).toLowerCase();
    const contentType = ALLOWED_VIDEO_EXTENSIONS[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Непідтримуваний формат." }, { status: 400 });
    }

    const filePath = path.join(
      /*turbopackIgnore: true*/ getStorageDir(),
      "videos",
      safeName
    );

    if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      return NextResponse.json({ error: "Відеофайл не знайдено." }, { status: 404 });
    }

    const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
    const fileSize = stat.size;
    const rangeHeader = req.headers.get("range");

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (isNaN(start) || isNaN(end) || start >= fileSize || end >= fileSize || start > end) {
        return new Response(null, {
          status: 416,
          headers: {
            "Content-Range": `bytes */${fileSize}`,
          },
        });
      }

      const chunkSize = end - start + 1;
      const fd = fs.openSync(/*turbopackIgnore: true*/ filePath, "r");
      const buffer = Buffer.alloc(chunkSize);
      fs.readSync(fd, buffer, 0, chunkSize, start);
      fs.closeSync(fd);

      return new Response(buffer, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunkSize),
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    const fullBuffer = fs.readFileSync(/*turbopackIgnore: true*/ filePath);
    return new Response(fullBuffer, {
      status: 200,
      headers: {
        "Content-Length": String(fileSize),
        "Accept-Ranges": "bytes",
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    console.error("[api/videos/stream] Error:", err);
    return NextResponse.json({ error: "Помилка стрімінгу відео." }, { status: 500 });
  }
}
