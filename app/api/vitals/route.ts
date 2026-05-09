import { NextRequest, NextResponse } from "next/server";
import logger from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    logger.info(
      {
        metric: body.name,
        value: body.value,
        rating: body.rating,
        page: body.page,
      },
      "Web Vital received"
    );
    return NextResponse.json({ ok: true });
  } catch {
    logger.error("Failed to process web vital");
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
