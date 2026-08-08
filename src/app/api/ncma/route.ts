type RequestArtwork = {
  ncmaLink: string;
};

type NCMAData = {
  title: string;
  artist: string;
  created: string;
  medium: string;
  dimensions: string;
  classification: string;
  department: string;
  objectNumber: string;
  description: string;
  imageUrl: string;
};

type Guide = {
  title: string;
  artist: string;
  date: string;
  medium: string;
  theme: string;
  introduction: string;
  look: string[];
  discussion: string;
  activity: string;
  artistInfo: string;
  composition: string;
  light: string;
  color: string;
  texture: string;
  style: string;
  takeaway: string;
};

function cleanText(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/\u00a0/g, " ")
    .trim();
}

function extractBetween(
  text: string,
  start: string,
  end: string
): string {
  const startIndex = text.indexOf(start);

  if (startIndex < 0) {
    return "";
  }

  const contentStart =
    startIndex + start.length;

  const endIndex =
    text.indexOf(end, contentStart);

  if (endIndex < 0) {
    return text
      .substring(contentStart)
      .trim();
  }

  return text
    .substring(contentStart, endIndex)
    .trim();
}

function extractImageUrl(html: string): string {
  /*
   * NCMA Learn pages contain the artwork image
   * near the "Work of Art" section.
   *
   * Try several common image representations.
   */

  // 1. Open Graph image
  const ogPatterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
  ];

  for (const pattern of ogPatterns) {
    const match = html.match(pattern);

    if (match?.[1]) {
      return new URL(
        match[1],
        "https://learn.ncartmuseum.org"
      ).toString();
    }
  }

  /*
   * 2. Find the artwork section.
   *
   * The NCMA page has:
   *
   * Image
   * Work of Art
   * Aphrodite...
   * Image
   * Created
   *
   * So search the HTML between "Work of Art"
   * and "Created".
   */

  const workIndex =
    html.indexOf("Work of Art");

  const createdIndex =
    html.indexOf("Created", workIndex);

  if (
    workIndex >= 0 &&
    createdIndex > workIndex
  ) {
    const artworkHtml =
      html.substring(
        workIndex,
        createdIndex
      );

    /*
     * Look for <img src="...">
     */
    const imgMatches =
      artworkHtml.match(
        /<img[^>]+src=["']([^"']+)["']/gi
      );

    if (imgMatches?.length) {
      for (
        let i = imgMatches.length - 1;
        i >= 0;
        i--
      ) {
        const match =
          imgMatches[i].match(
            /src=["']([^"']+)["']/i
          );

        if (match?.[1]) {
          const src =
            match[1];

          if (
            !src.startsWith("data:") &&
            !src.includes("logo") &&
            !src.includes("icon")
          ) {
            return new URL(
              src,
              "https://learn.ncartmuseum.org"
            ).toString();
          }
        }
      }
    }

    /*
     * Look for lazy-loaded images.
     */
    const lazyPatterns = [
      /data-src=["']([^"']+)["']/gi,
      /data-lazy-src=["']([^"']+)["']/gi,
      /data-original=["']([^"']+)["']/gi,
      /srcset=["']([^"']+)["']/gi,
    ];

    for (const pattern of lazyPatterns) {
      const matches =
        [...artworkHtml.matchAll(pattern)];

      if (matches.length) {
        const last =
          matches[matches.length - 1][1];

        if (
          last &&
          !last.startsWith("data:")
        ) {
          /*
           * srcset can contain:
           *
           * image1.jpg 300w,
           * image2.jpg 768w
           *
           * Take the largest/last URL.
           */
          const image =
            last
              .split(",")
              .pop()
              ?.trim()
              .split(/\s+/)[0];

          if (image) {
            return new URL(
              image,
              "https://learn.ncartmuseum.org"
            ).toString();
          }
        }
      }
    }

    /*
     * Look for an <a href="..."> containing
     * an image file.
     */
    const links =
      [...artworkHtml.matchAll(
        /<a[^>]+href=["']([^"']+)["'][^>]*>/gi
      )];

    for (let i = links.length - 1; i >= 0; i--) {
      const href = links[i][1];

      if (
        /\.(jpg|jpeg|png|webp)(\?|$)/i.test(
          href
        )
      ) {
        return new URL(
          href,
          "https://learn.ncartmuseum.org"
        ).toString();
      }
    }
  }

  /*
   * 3. Final fallback:
   * Search the entire page for image URLs.
   */

  const allImages =
    [
      ...html.matchAll(
        /<img[^>]+(?:src|data-src)=["']([^"']+)["']/gi
      ),
    ];

  for (
    let i = allImages.length - 1;
    i >= 0;
    i--
  ) {
    const src =
      allImages[i][1];

    if (
      src &&
      !src.startsWith("data:") &&
      !src.includes("logo") &&
      !src.includes("icon")
    ) {
      return new URL(
        src,
        "https://learn.ncartmuseum.org"
      ).toString();
    }
  }

  return "";
}

function extractNCMAData(
  html: string
): NCMAData {
  const text = cleanText(
    html
      .replace(
        /<script[\s\S]*?<\/script>/gi,
        " "
      )
      .replace(
        /<style[\s\S]*?<\/style>/gi,
        " "
      )
      .replace(
        /<noscript[\s\S]*?<\/noscript>/gi,
        " "
      )
      .replace(
        /<svg[\s\S]*?<\/svg>/gi,
        " "
      )
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
  );

  const title =
    extractBetween(
      text,
      "Work of Art",
      "Created"
    );

  const created =
    extractBetween(
      text,
      "Created",
      "Artist"
    );

  const artworkSection =
    text.substring(
      text.indexOf("Work of Art")
    );

  const artist =
    extractBetween(
      artworkSection,
      "Artist",
      "Dimensions"
    );

  const dimensions =
    extractBetween(
      text,
      "Dimensions",
      "Medium"
    );

  const medium =
    extractBetween(
      text,
      "Medium",
      "Credit"
    );

  const classification =
    extractBetween(
      text,
      "Classification",
      "Department"
    );

  const department =
    extractBetween(
      text,
      "Department",
      "Key Ideas"
    );

  const objectNumber =
    extractBetween(
      text,
      "Object Number",
      "Culture"
    );

  let description =
    extractBetween(
      text,
      "Learn More",
      "Read Less"
    );

  if (!description) {
    description =
      extractBetween(
        text,
        "Learn More",
        "Related"
      );
  }

  if (description.length > 8000) {
    description =
      description.substring(0, 8000);
  }

  const imageUrl =
    extractImageUrl(html);

  return {
    title: cleanText(title),
    artist: cleanText(artist),
    created: cleanText(created),
    medium: cleanText(medium),
    dimensions: cleanText(dimensions),
    classification:
      cleanText(classification),
    department:
      cleanText(department),
    objectNumber:
      cleanText(objectNumber),
    description:
      cleanText(description),
    imageUrl,
  };
}

/*
 * Create a useful museum tour without
 * requiring a paid AI API.
 */

function createNCMATour(
  artwork: NCMAData
): Guide {
  const title =
    artwork.title ||
    "NCMA Artwork";

  const artist =
    artwork.artist ||
    "Unknown artist";

  const description =
    artwork.description ||
    "The NCMA page does not provide a detailed description.";

  return {
    title,

    artist,

    date:
      artwork.created ||
      "Date not specified",

    medium:
      artwork.medium ||
      "Medium not specified",

    theme:
      "Look Closely and Discover",

    introduction:
      `"${title}" gives us an opportunity to slow down and look carefully. Before we talk about its history, let's begin with what we can see. What catches your attention first?`,

    look: [
      "What do you notice first?",
      "Where does your eye go next?",
      "What details seem especially important?",
      "What do you notice about the figure, object, pose, or surrounding space?",
      "What question does this artwork make you want to ask?"
    ],

    discussion:
      `The NCMA provides the following information about this artwork: ${description}`,

    activity:
      `Take 30 seconds to choose one detail in "${title}" that you think is important. Share your detail with someone else and explain why you chose it.`,

    artistInfo:
      `${artist}${
        artwork.created
          ? ` — ${artwork.created}.`
          : "."
      } ${
        artwork.medium
          ? `The artwork is made using ${artwork.medium}.`
          : ""
      }`,

    composition:
      "Look carefully at how the subject is arranged. Notice the central figure or object, the surrounding space, the direction of the body or forms, and where your eye naturally moves.",

    light:
      "Look for differences between lighter and darker areas. Notice how light helps reveal the shape and form of the artwork.",

    color:
      "Look carefully at the colors or the surface of the material. Notice areas of contrast and consider how they affect the visual emphasis.",

    texture:
      "Look for visible and implied textures. Consider how the material appears to feel: smooth, rough, soft, hard, polished, or worn.",

    style:
      `The artwork is identified by NCMA as ${
        artwork.classification ||
        "an artwork whose classification is not specified"
      }. Look for the shapes, proportions, materials, and techniques that help communicate its subject.`,

    takeaway:
      "Start with looking. Careful observation gives us clues that can lead us into the artwork's history, story, and meaning."
  };
}

export async function POST(
  request: Request
) {
  try {
    const body =
      (await request.json()) as RequestArtwork;

    const ncmaLink =
      body.ncmaLink?.trim();

    if (!ncmaLink) {
      return Response.json(
        {
          error:
            "NCMA artwork link is required."
        },
        { status: 400 }
      );
    }

    let url: URL;

    try {
      url = new URL(ncmaLink);
    } catch {
      return Response.json(
        {
          error:
            "Please enter a valid NCMA artwork link."
        },
        { status: 400 }
      );
    }

    /*
     * Only allow NCMA Learn pages.
     */

    if (
      url.hostname !==
        "learn.ncartmuseum.org" &&
      url.hostname !==
        "www.learn.ncartmuseum.org"
    ) {
      return Response.json(
        {
          error:
            "Please provide an NCMA Learn artwork link."
        },
        { status: 400 }
      );
    }

    /*
     * Fetch the actual NCMA webpage.
     */

    const pageResponse =
      await fetch(url.toString(), {
        headers: {
          "User-Agent":
            "Mozilla/5.0 NCMA Studio"
        },
        cache: "no-store"
      });

    if (!pageResponse.ok) {
      return Response.json(
        {
          error:
            "Could not read the NCMA artwork page."
        },
        { status: 502 }
      );
    }

    const html =
      await pageResponse.text();

    /*
     * Extract artwork information and image.
     */

    const ncma =
      extractNCMAData(html);

    if (!ncma.title) {
      return Response.json(
        {
          error:
            "Could not find the artwork information on the NCMA page."
        },
        { status: 422 }
      );
    }

    /*
     * Create the local NCMA tour.
     */

    const guide =
      createNCMATour(ncma);

    return Response.json({
      success: true,
      ncma,
      guide
    });

  } catch (error) {
    console.error(
      "NCMA route error:",
      error
    );

    return Response.json(
      {
        error:
          "Could not read the NCMA artwork page."
      },
      { status: 500 }
    );
  }
}
