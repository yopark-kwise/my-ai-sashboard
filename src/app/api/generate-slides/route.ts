// src/app/api/generate-slides/route.ts

import { NextResponse } from "next/server";

function cleanText(text: string) {
  return text
    .replace(/\n/g, " ")
    .replace(/-\s+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function createBullets(text: string) {

  const cleaned = cleanText(text);

  const sentences =
    cleaned.match(/[^.!?]+[.!?]+/g)
    ?.map(s => s.trim())
    .filter(s => s.length > 50)
    || [];


  return sentences
    .slice(0, 4);
}

function extractTitle(text: string) {
  return text
    .split(/ABSTRACT/i)[0]
    .replace(/^Preprint/i, "")
    .replace(/Azul Garza[\s\S]*/,"")
    .replace(/\s+/g," ")
    .trim();
}

function createSlides(
  content: string,
  maxSlides: number
) {

  const slides = [];

  // Remove everything before ABSTRACT.
  // This removes paper title, authors, emails, and affiliations.
  const abstractIndex = content.search(
    /A\s*B\s*S\s*T\s*R\s*A\s*C\s*T/i
  );

  if (abstractIndex >= 0) {
    content = content.substring(abstractIndex);
  }

  // Detect sections
  const sections = content.split(
    /(?=\n?\d+\s+[A-Z])|(?=\n?A\s*B\s*S\s*T\s*R\s*A\s*C\s*T)/i
  );


  for (const section of sections) {

    if (slides.length >= maxSlides) {
      break;
    }

    const cleaned = section.trim();

    if (cleaned.length < 100) {
      continue;
    }


    // Default section title
    let title = "Research Overview";
    let body = cleaned;


    // -----------------------------------------
    // ABSTRACT
    // -----------------------------------------

    if (
      /^A\s*B\s*S\s*T\s*R\s*A\s*C\s*T/i.test(cleaned)
    ) {

      title = "Abstract";

      body = cleaned
        .replace(
          /^A\s*B\s*S\s*T\s*R\s*A\s*C\s*T/i,
          ""
        )
        .trim();

    }


    // -----------------------------------------
    // NUMBERED SECTIONS
    // -----------------------------------------

    else {

      const match = cleaned.match(
        /^(\d+)\s+([A-Z][A-Z\s\-]{3,})/
      );

      if (match) {

        title = match[2]
          .replace(/\s+/g, " ")
          .trim();

        body = cleaned
          .replace(match[0], "")
          .trim();

      }

    }


    // -----------------------------------------
    // Split section into chunks
    // -----------------------------------------

    const chunks =
      body.match(
        /.{1,800}(?:\s|$)/g
      ) || [body];


    // -----------------------------------------
    // Create slides
    // -----------------------------------------

    for (const chunk of chunks) {

      if (slides.length >= maxSlides) {
        break;
      }

      const bullets = createBullets(chunk);

      // IMPORTANT:
      // Every chunk uses the SECTION title.
      // The chunk itself does NOT become the title.

      slides.push({
        title,
        bullets
      });

    }

  }

  return slides;
}


export async function POST(req: Request) {

  try {

    const {
      numberOfSlides,
      audience,
      content
    } = await req.json();


    console.log("Slides:", numberOfSlides);
    console.log("Audience:", audience);
    console.log("Content length:", content?.length);
    console.log("===== BEGIN CONTENT =====");
    console.log(content.substring(0, 1000));
    console.log("===== END CONTENT =====");

    const slides = createSlides(
      content || "",
      numberOfSlides || 10
    );


    console.log(
      "Generated slides:",
      slides
    );


    return NextResponse.json({
      success: true,
      slides
    });


  } catch (error) {

    console.error(
      "Generate slides error:",
      error
    );


    return NextResponse.json(
      {
        success:false,
        error:String(error)
      },
      {
        status:500
      }
    );
  }
}