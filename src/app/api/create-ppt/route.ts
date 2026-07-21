import { NextRequest, NextResponse } from "next/server";
import PptxGenJS from "pptxgenjs";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { slides } = await req.json();

    console.log("Creating PPT");
    console.log(slides);

    const pptx = new PptxGenJS();

    pptx.layout = "LAYOUT_WIDE";

    pptx.author = "Young AI Dashboard";
    pptx.subject = "AI Generated Presentation";
    pptx.title = "AI Presentation";

    slides.forEach((slideData: any, index: number) => {

      const slide = pptx.addSlide();

      slide.background = {
        color: "FFFFFF",
      };

      // Title
      slide.addText(
        slideData.title,
        {
          x: 0.5,
          y: 0.3,
          w: 8,
          h: 0.5,
          fontSize: 28,
          bold: true,
        }
      );


      // Bullet points
      slide.addText(
        slideData.bullets.map((b: string) => ({
          text: b,
          options: {
            bullet: {
              indent: 18,
            },
          },
        })),
        {
          x: 0.7,
          y: 1.2,
          w: 8,
          h: 3,
          fontSize: 20,
        }
      );


      // Footer
      slide.addText(
        `Slide ${index + 1}`,
        {
          x: 8.5,
          y: 6.8,
          w: 1,
          h: 0.2,
          fontSize: 10,
        }
      );

    });


    const file = await pptx.write({
      outputType: "arraybuffer",
    });


    return new NextResponse(file as ArrayBuffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",

        "Content-Disposition":
          "attachment; filename=ai-presentation.pptx",
      },
    });


  } catch (error) {

    console.error("PPT error:", error);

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