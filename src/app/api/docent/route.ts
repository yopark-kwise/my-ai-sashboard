import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type RequestArtwork = {
  title: string;
  artist?: string;
  ncmaLink?: string;
};

export async function POST(request: Request) {
  try {
    const artwork: RequestArtwork = await request.json();

    if (!artwork.title?.trim()) {
      return Response.json(
        {
          error: "Artwork title is required.",
        },
        { status: 400 }
      );
    }

    /*
     * We give the AI the user's artwork information.
     *
     * The AI can use the title, artist, and NCMA link
     * as evidence when creating the docent guide.
     */

    const prompt = `
You are an expert museum docent and art historian.

Create a museum tour guide for this artwork.

Artwork title:
${artwork.title}

Artist supplied by user:
${artwork.artist || "Not supplied"}

NCMA link supplied by user:
${artwork.ncmaLink || "Not supplied"}

IMPORTANT:
- Do not invent facts.
- If the artist is unknown, say that the artist is unknown.
- If information is uncertain, clearly say so.
- If an NCMA link is supplied, use the information from that link as the primary source.
- Write for a general museum audience.
- Make the tour interactive.
- Keep the language natural enough for a docent to say aloud.

Return JSON with exactly these fields:

{
  "title": "",
  "artist": "",
  "theme": "",
  "introduction": "",
  "look": [],
  "discussion": "",
  "activity": "",
  "artistInfo": "",
  "composition": "",
  "light": "",
  "color": "",
  "texture": "",
  "style": "",
  "takeaway": ""
}

Requirements:

theme:
A short theme such as "Power", "Beauty", "Identity", "Drama", "Mystery", or "Intelligence".

introduction:
A short spoken introduction for a docent.

look:
3 to 5 observation questions that make visitors look carefully at the artwork before the docent explains it.

discussion:
A short discussion connecting what visitors see to the story, history, mythology, symbolism, or meaning of the artwork.

activity:
One short interactive activity suitable for a museum group.
It should take about 1-2 minutes.

artistInfo:
Relevant information about the artist, workshop, period, or artistic tradition.

composition:
Explain the arrangement of figures, objects, space, movement, and visual focus.

light:
Explain the use of light and shadow if relevant.

color:
Explain important colors and how they contribute to the artwork.

texture:
Explain visible or implied textures and how they affect the viewer.

style:
Explain the artistic style or period in accessible language.

takeaway:
One memorable sentence or short paragraph that summarizes what visitors should remember.
`;

    const response = await client.responses.create({
      model: "gpt-5",
      input: prompt,
    });

    const text = response.output_text;

    let guide;

    try {
      guide = JSON.parse(text);
    } catch {
      guide = {
        title: artwork.title,
        artist: artwork.artist || "",
        theme: "",
        introduction: text,
        look: [],
        discussion: "",
        activity: "",
        artistInfo: artwork.artist || "",
        composition: "",
        light: "",
        color: "",
        texture: "",
        style: "",
        takeaway: "",
      };
    }

    return Response.json({
      success: true,
      guide,
    });

  } catch (error) {
    console.error("Docent API error:", error);

    return Response.json(
      {
        error: "Could not generate docent guide.",
      },
      { status: 500 }
    );
  }
}

