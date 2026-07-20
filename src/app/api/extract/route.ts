import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { filename } = await req.json();

    console.log("Filename:", filename);

    const filePath = path.join(
      process.cwd(),
      "uploads",
      filename
    );

    console.log("Reading file:", filePath);

    const buffer = await fs.readFile(filePath);

    const pdf = await pdfjsLib.getDocument({
      data: buffer,
    }).promise;

    let text = "";

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);

      const content = await page.getTextContent();

      const pageText = content.items
        .map((item: any) => item.str)
        .join(" ");

      text += pageText + "\n";
    }

    return NextResponse.json({
      success: true,
      pages: pdf.numPages,
      text,
    });

  } catch (error) {
    console.error("Extract error:", error);

    return NextResponse.json(
      {
        success: false,
        error: String(error),
      },
      {
        status: 500,
      }
    );
  }
}
