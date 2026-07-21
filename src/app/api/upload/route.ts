import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import pdfParse from "pdf-parse";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        {
          error: "No file uploaded",
        },
        {
          status: 400,
        }
      );
    }


    // Convert File to Uint8Array
    const bytes = await file.arrayBuffer();
    const uint8Array = new Uint8Array(bytes);


    // Save file
    const uploadDir = path.join(
      process.cwd(),
      "uploads"
    );

    await mkdir(uploadDir, {
      recursive: true,
    });


    const filePath = path.join(
      uploadDir,
      file.name
    );


    await writeFile(
      filePath,
      Buffer.from(uint8Array)
    );


    console.log(
      "Saved file:",
      filePath
    );

    let text = "";

    console.log(
      "Extracted text length:",
      text.length
    );


    return NextResponse.json({
      success: true,
      filename: file.name,
      size: file.size,
      type: file.type,
      text,
    });


  } catch (error) {

    console.error(
      "Upload error:",
      error
    );

    return NextResponse.json(
      {
        error: "Upload failed",
      },
      {
        status: 500,
      }
    );
  }
}