import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json(
        {
          success: false,
          error: "No text provided",
        },
        {
          status: 400,
        }
      );
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert lecture designer. Summarize research papers into teaching materials.",
        },
        {
          role: "user",
          content: `
Summarize this paper.

Provide:
1. A short summary
2. Key concepts
3. A lecture outline

Paper:

${text.substring(0, 12000)}
`,
        },
      ],
    });

    return NextResponse.json({
      success: true,
      summary: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("Summary error:", error);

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