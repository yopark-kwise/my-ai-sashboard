import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import PDFParser from "pdf2json";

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

    console.log("Reading PDF:", filePath);

    const buffer = await fs.readFile(filePath);

    const text = await new Promise<string>((resolve, reject) => {
      const pdfParser = new PDFParser();

      pdfParser.on("pdfParser_dataError", (errData: any) => {
        reject(errData.parserError);
      });

      pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
        let extractedText = "";

        for (const page of pdfData.Pages) {
          for (const textItem of page.Texts) {
            if (textItem.R) {
              extractedText += textItem.R[0].T + " ";
            }
          }
          extractedText += "\n";
        }

        resolve(extractedText);
      });

      pdfParser.parseBuffer(buffer);
    });

    console.log("Extracted characters:", text.length);

    return NextResponse.json({
      success: true,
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