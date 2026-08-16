type RequestArtwork = {
  ncmaLink: string;
};

type NCMAData = {
  title: string;
  artist: string;
  created: string;
  nationality: string;
  birthDeath: string;
  viewStatus: string;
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

/* =========================================================
   TEXT CLEANING
   ========================================================= */

function decodeHtml(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#8217;/gi, "'")
    .replace(/&#8220;/gi, '"')
    .replace(/&#8221;/gi, '"')
    .replace(/&#8211;/gi, "–")
    .replace(/&#8212;/gi, "—")
    .replace(/&#038;/gi, "&");
}

function cleanText(text: string): string {
  return decodeHtml(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtml(text: string): string {
  return cleanText(text);
}

/* =========================================================
   META
   ========================================================= */

function extractMeta(
  html: string,
  property: string
): string {
  const patterns = [
    new RegExp(
      `<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']*)["']`,
      "i"
    ),

    new RegExp(
      `<meta[^>]+content=["']([^"']*)["'][^>]+property=["']${property}["']`,
      "i"
    ),

    new RegExp(
      `<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']*)["']`,
      "i"
    ),

    new RegExp(
      `<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${property}["']`,
      "i"
    ),
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);

    if (match?.[1]) {
      return cleanText(match[1]);
    }
  }

  return "";
}

/* =========================================================
   TITLE
   ========================================================= */

function cleanArtworkTitle(
  value: string
): string {
  return stripHtml(value)
    .replace(
      /\s*[|–—-]\s*NCMA\s*Learn.*$/i,
      ""
    )
    .replace(
      /\s*[|–—-]\s*North Carolina Museum of Art.*$/i,
      ""
    )
    .replace(
      /\s*\(work of art\)\s*$/i,
      ""
    )
    .replace(
      /^Work of Art\s*/i,
      ""
    )
    .trim();
}

function extractTitle(
  html: string
): string {
  const ogTitle =
    extractMeta(html, "og:title");

  if (ogTitle) {
    return cleanArtworkTitle(
      ogTitle
    );
  }

  const titleMatch =
    html.match(
      /<title[^>]*>([\s\S]*?)<\/title>/i
    );

  if (titleMatch?.[1]) {
    return cleanArtworkTitle(
      titleMatch[1]
    );
  }

  const h1Match =
    html.match(
      /<h1[^>]*>([\s\S]*?)<\/h1>/i
    );

  if (h1Match?.[1]) {
    return cleanArtworkTitle(
      h1Match[1]
    );
  }

  return "";
}

/* =========================================================
   IMAGE
   ========================================================= */

function extractImageUrl(
  html: string
): string {
  /*
   * 1. Try Open Graph image.
   */
  const ogImage =
    extractMeta(html, "og:image");

  if (
    ogImage &&
    !/Learn-logo|logo-rebrand/i.test(ogImage)
  ) {
    try {
      return new URL(
        ogImage,
        "https://learn.ncartmuseum.org"
      ).toString();
    } catch {
      return ogImage;
    }
  }

  /*
   * 2. Try Twitter image.
   */
  const twitterPatterns = [
    /<meta[^>]+property=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,

    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,

    /<meta[^>]+itemprop=["']image["'][^>]+content=["']([^"']+)["']/i,
  ];

  for (
    const pattern of twitterPatterns
  ) {
    const match =
      html.match(pattern);

    if (!match?.[1]) {
      continue;
    }

    const imageUrl =
      match[1].trim();

    if (
      /Learn-logo|logo-rebrand/i.test(
        imageUrl
      )
    ) {
      continue;
    }

    try {
      return new URL(
        imageUrl,
        "https://learn.ncartmuseum.org"
      ).toString();
    } catch {
      return imageUrl;
    }
  }

  /*
   * 3. Look for artwork images.
   *
   * Do NOT use the first <img> on the page,
   * because that can be the NCMA navigation logo.
   */
  const imagePatterns = [
    /<img[^>]+src=["']([^"']+)["'][^>]*>/gi,

    /<img[^>]+data-src=["']([^"']+)["'][^>]*>/gi,

    /<img[^>]+data-lazy-src=["']([^"']+)["'][^>]*>/gi,
  ];

  for (
    const pattern of imagePatterns
  ) {
    let match: RegExpExecArray | null;

    while (
      (match = pattern.exec(html)) !== null
    ) {
      const imageUrl =
        match[1].trim();

      /*
       * Skip logos and other obvious
       * site/navigation images.
       */
      if (
        /Learn-logo|logo-rebrand|logo|icon|avatar/i.test(
          imageUrl
        )
      ) {
        continue;
      }

      try {
        return new URL(
          imageUrl,
          "https://learn.ncartmuseum.org"
        ).toString();
      } catch {
        return imageUrl;
      }
    }
  }

  return "";
}

/* =========================================================
   JSON-LD
   ========================================================= */

function extractJsonLd(
  html: string
): unknown[] {
  const results: unknown[] = [];

  const matches = [
    ...html.matchAll(
      /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    ),
  ];

  for (const match of matches) {
    try {
      const parsed =
        JSON.parse(match[1]);

      if (Array.isArray(parsed)) {
        results.push(...parsed);
      } else {
        results.push(parsed);
      }
    } catch {
      // Ignore invalid JSON-LD.
    }
  }

  return results;
}

function findJsonValue(
  items: unknown[],
  keys: string[]
): string {
  for (const item of items) {
    if (
      !item ||
      typeof item !== "object"
    ) {
      continue;
    }

    const object =
      item as Record<
        string,
        unknown
      >;

    for (const key of keys) {
      const value =
        object[key];

      if (
        typeof value === "string" &&
        value.trim()
      ) {
        return cleanText(value);
      }

      if (
        value &&
        typeof value === "object" &&
        "name" in value
      ) {
        const name =
          (
            value as Record<
              string,
              unknown
            >
          ).name;

        if (
          typeof name === "string" &&
          name.trim()
        ) {
          return cleanText(name);
        }
      }
    }
  }

  return "";
}

/* =========================================================
   ARTWORK SECTION
   ========================================================= */

function extractArtworkSection(
  html: string
): string {
  const patterns = [
    /<main[^>]*>([\s\S]*?)<\/main>/i,

    /<article[^>]*>([\s\S]*?)<\/article>/i,
  ];

  for (const pattern of patterns) {
    const match =
      html.match(pattern);

    if (match?.[1]) {
      return match[1];
    }
  }

  return html;
}

/* =========================================================
   EXTRACT VALUE AFTER LABEL
   ========================================================= */

function extractLabeledValue(
  html: string,
  label: string,
  nextLabels: string[]
): string {
  /*
   * =========================================================
   * SPECIAL CASE: ON VIEW
   * =========================================================
   *
   * Collection pages have:
   *
   *   On View
   *   On view
   *
   * or:
   *
   *   On View
   *   Not on view
   *
   * "On View" is the field label.
   * Its value is stored in the following
   * detailFieldValue element.
   *
   * Do not hard-code the possible values.
   */
  if (/^On\s+View$/i.test(label)) {
    const onViewPattern =
      /On\s+View[\s\S]*?<span[^>]*class=["'][^"']*detailFieldValue[^"']*["'][^>]*>([\s\S]*?)<\/span>/i;

    const onViewMatch =
      html.match(onViewPattern);

    if (onViewMatch?.[1]) {
      return cleanText(
        onViewMatch[1]
      );
    }

    return "";
  }

  const escapedLabel =
    label.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

  const escapedNext =
    nextLabels
      .map((item) =>
        item.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        )
      )
      .join("|");

  /*
   * Capture EVERYTHING between the field label
   * and the next known field label.
   *
   * This is important because the artist name
   * may be inside an <a> element.
   */
  const pattern =
    new RegExp(
      `${escapedLabel}\\s*` +
        `([\\s\\S]*?)` +
        `(?=${escapedNext}|$)`,
      "i"
    );

  const match =
    html.match(pattern);

  if (!match?.[1]) {
    return "";
  }

  let value =
    stripHtml(match[1]);

  /*
   * Remove NCMA navigation/metadata words that
   * can appear around the actual artist name.
   */
  value = value
    .replace(
      /^Tags\s*/i,
      ""
    )
    .replace(
      /\s+Tags\s*/gi,
      " "
    )
    .replace(
      /\s+Nationality\s+.*$/i,
      ""
    )
    .replace(
      /\s+Birth\/Death\s+.*$/i,
      ""
    )
    .trim();

  /*
   * Reject obvious navigation contamination.
   */
  if (
    value.length > 300 ||
    /Exhibitions\s+Spaces\s+Park/i.test(
      value
    ) ||
    /Programs\s+Upcoming\s+Events/i.test(
      value
    ) ||
    /Lesson Plans\s+All Lesson Plans/i.test(
      value
    )
  ) {
    return "";
  }

  return value;
}

/* =========================================================
   ARTIST EXTRACTION
   ========================================================= */

/*
 * NCMA pages can contain the word "Artist" many times
 * because of the site's navigation.
 *
 * We therefore try several increasingly specific methods
 * and reject navigation text.
 */

function extractArtist(
  html: string,
  artworkSection: string,
  jsonLd: unknown[]
): string {
  /*
   * 1. Try JSON-LD first.
   */
  const jsonArtist =
    findJsonValue(
      jsonLd,
      [
        "artist",
        "creator",
      ]
    );

  if (
    jsonArtist &&
    isValidArtist(jsonArtist)
  ) {
    return jsonArtist;
  }

  /*
   * 2. NCMA artwork pages use an Elementor
   * heading containing exactly "Artist",
   * followed by a shortcode/taxonomy block.
   *
   * Example:
   *
   * <span ...>Artist</span>
   * ...
   * <a ...>
   *   Ubaldo Gandolfi
   * </a>
   *
   * We search AFTER the actual Artist heading,
   * not the navigation menu.
   */
  const artistHeadingPattern =
    /<span[^>]*class=["'][^"']*elementor-heading-title[^"']*["'][^>]*>\s*Artist\s*<\/span>/i;

  const headingMatch =
    artworkSection.match(
      artistHeadingPattern
    );

  if (headingMatch) {
    const startIndex =
      headingMatch.index! +
      headingMatch[0].length;

    /*
     * Only inspect the HTML immediately after
     * the Artist heading.
     *
     * Stop before the next major metadata heading.
     */
    const afterArtist =
      artworkSection.substring(
        startIndex,
        startIndex + 5000
      );

    /*
     * NCMA stores the actual artist in a link
     * whose URL contains /artists/?...
     */
    const artistLinkMatches = [
      ...afterArtist.matchAll(
        /<a[^>]+href=["'][^"']*\/artists\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi
      ),
    ];

    for (
      const match of artistLinkMatches
    ) {
      const candidate =
        cleanText(
          stripHtml(
            match[1] || ""
          )
        );

      if (
        candidate &&
        isValidArtist(candidate) &&
        !/^artists?$/i.test(candidate) &&
        !/^italian$/i.test(candidate) &&
        !/^european$/i.test(candidate)
      ) {
        return candidate;
      }
    }

    /*
     * Some NCMA pages may not put the artist
     * in an /artists/ link. Try the first useful
     * text inside the shortcode area.
     */
    const textMatches = [
      ...afterArtist.matchAll(
        /<span[^>]*class=["'][^"']*taxonomy-link-item[^"']*["'][^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/gi
      ),
    ];

    for (
      const match of textMatches
    ) {
      const candidate =
        cleanText(
          stripHtml(
            match[1] || ""
          )
        );

      if (
        candidate &&
        isValidArtist(candidate) &&
        !/^artists?$/i.test(candidate) &&
        !/^italian$/i.test(candidate) &&
        !/^european$/i.test(candidate)
      ) {
        return candidate;
      }
    }
  }

  /*
   * 3. Fallback: look for an explicit Artist
   * label in the artwork section.
   */
  const labeledArtist =
    extractLabeledValue(
      artworkSection,
      "Artist",
      [
        "Tags",
        "Nationality",
        "Birth/Death",
        "Created",
        "Medium",
        "Dimensions",
        "Classification",
        "Department",
        "Object Number",
        "Credit",
        "Key Ideas",
        "Learn More",
      ]
    );

  if (
    labeledArtist &&
    isValidArtist(labeledArtist)
  ) {
    return labeledArtist;
  }

  /*
   * 4. Final fallback: look for an artist link
   * anywhere in the artwork section.
   */
  const artistLinks = [
    ...artworkSection.matchAll(
      /<a[^>]+href=["'][^"']*\/artists\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi
    ),
  ];

  for (
    const match of artistLinks
  ) {
    const candidate =
      cleanText(
        stripHtml(
          match[1] || ""
        )
      );

    if (
      candidate &&
      isValidArtist(candidate) &&
      !/^artists?$/i.test(candidate) &&
      !/^italian$/i.test(candidate) &&
      !/^european$/i.test(candidate)
    ) {
      return candidate;
    }
  }

  return "";
}

/* =========================================================
   VALIDATE ARTIST
   ========================================================= */

function isValidArtist(
  value: string
): boolean {
  const artist =
    cleanText(value);

  if (!artist) {
    return false;
  }

  /*
   * Artist names should be short.
   */
  if (artist.length > 150) {
    return false;
  }

  /*
   * Reject NCMA navigation.
   */
  const navigationPattern =
    /Exhibitions|Spaces|Park East|Building Galleries|Programs|Upcoming Events|School Tours|Virtual Field Trips|Professional Development|Independent Studies|Artists in Process|Teen Programs|College Resources|Ready-to-Go Resources|Explore Art Cards|Quick Tips|Videos|About NCMA|Works of Art|About Artists|About Making|Lesson Plans|Dance|Drama|English|Math|Science|Social Studies|Visual Arts|Concept Maps|Stories|Links/i;

  if (
    navigationPattern.test(
      artist
    )
  ) {
    return false;
  }

  return true;
}

/* =========================================================
   EXTRACT NCMA DATA
   ========================================================= */

  function extractNCMACollectionData(
    html: string,
    baseUrl: string
  ): NCMAData {
    const getField = (
      className: string
    ): string => {
      const pattern = new RegExp(
        `<div[^>]*class=["'][^"']*${className}[^"']*["'][^>]*>([\\s\\S]*?)<\\/div>`,
        "i"
      );

      const match = html.match(pattern);

      if (!match?.[1]) {
        return "";
      }

      return cleanText(match[1]);
    };

    /*
    * TITLE
    */
    const titleMatch = html.match(
      /<div[^>]*property=["']name["'][^>]*itemprop=["']name["'][^>]*class=["'][^"']*titleField[^"']*["'][^>]*>[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/i
    );

    const title = titleMatch?.[1]
      ? cleanText(titleMatch[1])
      : extractMeta(html, "og:title");

    /*
    * ARTIST / NATIONALITY / BIRTH-DEATH
    *
    * Collection page has these together:
    *
    * Artist
    * Jan Lievens
    * Dutch, 1607–1674
    */

    let artist = "";
    let nationality = "";
    let birthDeath = "";

    const peopleFieldMatch = html.match(
      /<div[^>]*class=["'][^"']*peopleField[^"']*["'][\s\S]*?<\/div>/i
    );

    if (peopleFieldMatch?.[0]) {
      const peopleField =
        peopleFieldMatch[0];

      /*
      * Get artist from the /people/ link.
      */
      const artistMatch =
        peopleField.match(
          /<a[^>]+href=["'][^"']*\/people\/[^"']*["'][^>]*>([\s\S]*?)<\/a>/i
        );

      if (artistMatch?.[1]) {
        artist =
          cleanText(
            artistMatch[1]
          );
      }

      /*
      * Get the complete visible text
      * from the Artist field.
      */
      const peopleText =
        cleanText(
          peopleField
        );

      /*
      * Remove the artist name.
      *
      * Example:
      *
      * Jan Lievens Dutch, 1607–1674
      *
      * becomes:
      *
      * Dutch, 1607–1674
      */
      let details =
        peopleText;

      if (artist) {
        details =
          details
            .replace(
              artist,
              ""
            )
            .trim();
      }

      /*
      * Split:
      *
      * Dutch, 1607–1674
      *
      * into:
      *
      * nationality = Dutch
      * birthDeath  = 1607–1674
      */
      const detailsMatch =
        details.match(
          /^([^,]+),\s*(.+)$/
        );

      if (detailsMatch) {
        nationality =
          cleanText(
            detailsMatch[1]
          );

        birthDeath =
          cleanText(
            detailsMatch[2]
          );
      }
    }

    /*
    * DATE
    */
    const dateMatch = html.match(
      /<span[^>]*property=["']dateCreated["'][^>]*itemprop=["']dateCreated["'][^>]*class=["'][^"']*detailFieldValue[^"']*["'][^>]*>([\s\S]*?)<\/span>/i
    );

    const created = dateMatch?.[1]
      ? cleanText(dateMatch[1])
      : "";

    /*
    * MEDIUM
    */
    const mediumMatch = html.match(
      /<span[^>]*property=["']artMedium["'][^>]*itemprop=["']artMedium["'][^>]*class=["'][^"']*detailFieldValue[^"']*["'][^>]*>([\s\S]*?)<\/span>/i
    );

    const medium = mediumMatch?.[1]
      ? cleanText(mediumMatch[1])
      : "";

    /*
    * DIMENSIONS
    */
    const dimensions =
      getField("dimensionsField");

    /*
    * CLASSIFICATION
    */
    const classificationMatch = html.match(
      /<span[^>]*property=["']artForm["'][^>]*itemprop=["']artForm["'][^>]*class=["'][^"']*detailFieldValue[^"']*["'][^>]*>([\s\S]*?)<\/span>/i
    );

    const classification =
      classificationMatch?.[1]
        ? cleanText(classificationMatch[1])
        : "";

    /*
    * OBJECT NUMBER
    */
    const objectNumber =
      getField("invnoField");

    /*
    * DESCRIPTION / LABEL TEXT
    */
    const description =
      getField("labelTextField");

    /*
    * IMAGE
    *
    * Try Open Graph first because the Collection page
    * normally identifies the artwork image there.
    *
    * If that is unavailable, look through <img> tags
    * and skip obvious navigation/logo images.
    */
    let imageUrl = "";

    const ogImage = extractMeta(
      html,
      "og:image"
    );

    if (
      ogImage &&
      !/logo|icon|avatar|favicon/i.test(
        ogImage
      )
    ) {
      try {
        imageUrl = new URL(
          ogImage,
          baseUrl
        ).toString();
      } catch {
        imageUrl = ogImage;
      }
    }

    if (!imageUrl) {
      const imagePatterns = [
        /<img[^>]+src=["']([^"']+)["'][^>]*>/gi,
        /<img[^>]+data-src=["']([^"']+)["'][^>]*>/gi,
        /<img[^>]+data-lazy-src=["']([^"']+)["'][^>]*>/gi,
      ];

      for (const pattern of imagePatterns) {
        let match: RegExpExecArray | null;

        while (
          (match = pattern.exec(html)) !== null
        ) {
          const candidate =
            match[1].trim();

          if (
            !candidate ||
            /logo|icon|avatar|favicon|placeholder/i.test(
              candidate
            )
          ) {
            continue;
          }

          try {
            imageUrl = new URL(
              candidate,
              baseUrl
            ).toString();
          } catch {
            imageUrl = candidate;
          }

          if (imageUrl) {
            break;
          }
        }

        if (imageUrl) {
          break;
        }
      }
    }

    /*
      * =========================================================
      * VIEW STATUS
      * =========================================================
      *
      * "On View" is the field label.
      * Extract only the value that follows it.
      */

      const viewStatus =
        extractLabeledValue(
          html,
          "On View",
          [
            "Artist",
            "Date",
            "Medium",
            "Dimensions",
            "Classifications",
            "Credit Line",
            "Object number",
          ]
        );
        
    return {
      title: cleanArtworkTitle(title),
      artist: cleanText(artist),
      created: cleanText(created),
      nationality: cleanText(nationality),
      birthDeath: cleanText(birthDeath),
      viewStatus,
      medium: cleanText(medium),
      dimensions: cleanText(dimensions),
      classification: cleanText(classification),
      department: "",
      objectNumber: cleanText(objectNumber),
      description: cleanText(description),
      imageUrl,
    };
  }

  function extractNCMAData(
    html: string
  ): NCMAData {
    const jsonLd =
      extractJsonLd(html);

    /*
    * =========================================================
    * TITLE
    * =========================================================
    */

    const title =
      extractTitle(html);

    /*
    * =========================================================
    * MAIN ARTWORK SECTION
    * =========================================================
    */

    const artworkSection =
      extractArtworkSection(html);

    /*
    * =========================================================
    * ARTIST
    * =========================================================
    *
    * IMPORTANT:
    *
    * On NCMA pages the actual artist link looks like:
    *
    * /artists/?_keyword_search=ubaldo-gandolfi
    *
    * Nationality links look like:
    *
    * /artists/?_nationalities=italian
    *
    * Therefore we specifically look for
    * "_keyword_search" and NOT just "/artists/".
    */

    let artist = "";

    const artistLinkMatches = [
      ...artworkSection.matchAll(
        /<a[^>]+href=["'][^"']*\/artists\/\?_keyword_search=[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi
      ),
    ];

    for (const match of artistLinkMatches) {
      const candidate =
        cleanText(
          stripHtml(
            match[1] || ""
          )
        );

      if (
        isValidArtist(candidate)
      ) {
        artist = candidate;
        break;
      }
    }

    /*
    * =========================================================
    * ARTIST FALLBACK: JSON-LD
    * =========================================================
    */

    if (!artist) {
      const jsonArtist =
        findJsonValue(
          jsonLd,
          [
            "artist",
            "creator",
          ]
        );

      if (
        jsonArtist &&
        isValidArtist(jsonArtist)
      ) {
        artist = jsonArtist;
      }
    }

    /*
    * =========================================================
    * ARTIST CLEANUP
    * =========================================================
    */

    artist =
      cleanText(
        artist
      )
        .replace(
          /^Artist\s*/i,
          ""
        )
        .replace(
          /\s+Nationality\b[\s\S]*$/i,
          ""
        )
        .replace(
          /\s+Birth\/Death\b[\s\S]*$/i,
          ""
        )
        .replace(
          /\s+Tags\b[\s\S]*$/i,
          ""
        )
        .trim();

    /*
    * Never allow field labels to become
    * the artist.
    */

    if (
      /^(artist|artists|tags|nationality|birth\/death|created|medium|dimensions|classification|department|object number|unknown|unknown artist)$/i.test(
        artist
      )
    ) {
      artist = "";
    }

    /*
    * =========================================================
    * NATIONALITY
    * =========================================================
    */

    const nationality =
      extractLabeledValue(
        artworkSection,
        "Nationality",
        [
          "Birth/Death",
          "Created",
          "Medium",
          "Dimensions",
          "Classification",
          "Department",
          "Object Number",
          "Credit",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * BIRTH / DEATH
    * =========================================================
    */

    const birthDeath =
      extractLabeledValue(
        artworkSection,
        "Birth/Death",
        [
          "Created",
          "Medium",
          "Dimensions",
          "Classification",
          "Department",
          "Object Number",
          "Credit",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * CREATED
    * =========================================================
    */

    let created =
      findJsonValue(
        jsonLd,
        [
          "dateCreated",
          "date",
        ]
      );

    if (!created) {
      created =
        extractLabeledValue(
          artworkSection,
          "Created",
          [
            "Artist",
            "Tags",
            "Nationality",
            "Birth/Death",
            "Medium",
            "Dimensions",
            "Classification",
            "Department",
            "Object Number",
            "Credit",
            "Key Ideas",
            "Learn More",
          ]
        );
    }

    /*
    * =========================================================
    * MEDIUM
    * =========================================================
    */

    const medium =
      extractLabeledValue(
        artworkSection,
        "Medium",
        [
          "Dimensions",
          "Classification",
          "Department",
          "Object Number",
          "Credit",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * DIMENSIONS
    * =========================================================
    */

    const dimensions =
      extractLabeledValue(
        artworkSection,
        "Dimensions",
        [
          "Medium",
          "Classification",
          "Department",
          "Object Number",
          "Credit",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * CLASSIFICATION
    * =========================================================
    */

    const classification =
      extractLabeledValue(
        artworkSection,
        "Classification",
        [
          "Department",
          "Object Number",
          "Credit",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * DEPARTMENT
    * =========================================================
    */

    const department =
      extractLabeledValue(
        artworkSection,
        "Department",
        [
          "Object Number",
          "Credit",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * OBJECT NUMBER
    * =========================================================
    */

    const objectNumber =
      extractLabeledValue(
        artworkSection,
        "Object Number",
        [
          "Credit",
          "Culture",
          "Classification",
          "Department",
          "Key Ideas",
          "Learn More",
        ]
      );

    /*
    * =========================================================
    * DESCRIPTION / KEY IDEAS
    * =========================================================
    */

    let description = "";

    const keyIdeasMatch =
      artworkSection.match(
        /Key Ideas([\s\S]*?)(?=Learn More|Additional Resources|<\/main>|<\/article>)/i
      );

    if (
      keyIdeasMatch &&
      keyIdeasMatch[1]
    ) {
      description =
        stripHtml(
          keyIdeasMatch[1]
        );

      if (
        description.length > 4000
      ) {
        description =
          description.substring(
            0,
            4000
          );
      }
    }

    /*
    * Prevent navigation text from becoming
    * the artwork description.
    */

    if (
      /Exhibitions\s+Spaces\s+Park/i.test(
        description
      ) ||
      /Programs\s+Upcoming\s+Events/i.test(
        description
      ) ||
      /Lesson Plans\s+All Lesson Plans/i.test(
        description
      )
    ) {
      description = "";
    }

    /*
    * =========================================================
    * FINAL RESULT
    * =========================================================
    *
    * IMPORTANT:
    *
    * If the artist cannot be extracted,
    * return an empty string.
    *
    * Do NOT return "Unknown artist" here.
    */

    return {
      title:
        cleanArtworkTitle(
          title
        ),

      artist:
        cleanText(
          artist
        ),

      viewStatus:
        "Unknown view status",

      nationality:
        artist
          ? cleanText(
              nationality
            )
          : "",

      birthDeath:
        artist
          ? cleanText(
              birthDeath
            )
          : "",

      created:
        cleanText(
          created
        ),

      medium:
        cleanText(
          medium
        ),

      dimensions:
        cleanText(
          dimensions
        ),

      classification:
        cleanText(
          classification
        ),

      department:
        cleanText(
          department
        ),

      objectNumber:
        cleanText(
          objectNumber
        ),

      description:
        cleanText(
          description
        ),

      imageUrl:
        extractImageUrl(
          html
        ),
    };
  }  

/* =========================================================
   CREATE SINGLE ARTWORK GUIDE
   ========================================================= */

function createNCMATour(
  artwork: NCMAData
): Guide {
  const title =
    artwork.title ||
    "NCMA Artwork";

  const artist =
    artwork.artist ||
    "Unknown artist";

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
      "What question does this artwork make you want to ask?",
    ],

    discussion:
      artwork.description ||
      "The NCMA page does not provide a detailed description.",

    activity:
      `Take 30 seconds to choose one detail in "${title}" that you think is important. Share your detail with someone else and explain why you chose it.`,

    artistInfo:
      `${artist}${
        artwork.created
          ? ` — ${artwork.created}.`
          : "."
      }${
        artwork.medium
          ? ` The artwork is made using ${artwork.medium}.`
          : ""
      }`,

    composition:
      "Look carefully at how the subject is arranged. Notice the central figure or object, the surrounding space, the direction of the body or forms, and where your eye naturally moves.",

    light:
      "Look for differences between lighter and darker areas. Notice how light helps reveal shape and form.",

    color:
      "Look carefully at the colors or the surface of the material. Notice areas of contrast and consider how they affect visual emphasis.",

    texture:
      "Look for visible and implied textures. Consider how the material appears to feel: smooth, rough, soft, hard, polished, or worn.",

    style:
      `The artwork is identified by NCMA as ${
        artwork.classification ||
        "an artwork whose classification is not specified"
      }. Look for the shapes, proportions, materials, and techniques that help communicate its subject.`,

    takeaway:
      "Start with looking. Careful observation gives us clues that can lead us into the artwork's history, story, and meaning.",
  };
}

/* =========================================================
   POST
   ========================================================= */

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
            "NCMA artwork link is required.",
        },
        {
          status: 400,
        }
      );
    }

    let url: URL;

    try {
      url = new URL(
        ncmaLink
      );
    } catch {
      return Response.json(
        {
          error:
            "Please enter a valid NCMA artwork link.",
        },
        {
          status: 400,
        }
      );
    }

    const hostname =
      url.hostname.toLowerCase();

    if (
      hostname !== "learn.ncartmuseum.org" &&
      hostname !== "www.learn.ncartmuseum.org" &&
      hostname !== "collection.ncartmuseum.org"
    ) {
      return Response.json(
        {
          error: "Please provide an NCMA artwork link.",
        },
        {
          status: 400,
        }
      );
    }

    const pageResponse =
      await fetch(
        url.toString(),
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/151 Safari/537.36",

            Accept:
              "text/html,application/xhtml+xml",

            "Accept-Language":
              "en-US,en;q=0.9",
          },

          cache:
            "no-store",
        }
      );

    if (!pageResponse.ok) {
      return Response.json(
        {
          error:
            `NCMA page returned HTTP ${pageResponse.status}.`,
        },
        {
          status: 502,
        }
      );
    }

    const html =
      await pageResponse.text();

    if (
      !html ||
      html.length < 100
    ) {
      return Response.json(
        {
          error:
            "NCMA returned an empty page.",
        },
        {
          status: 502,
        }
      );
    }

    const ncma =
      hostname === "collection.ncartmuseum.org"
        ? extractNCMACollectionData(
            html,
            url.toString()
          )
        : extractNCMAData(html);

    if (!ncma.title) {
      console.error(
        "NCMA extraction failed:",
        url.toString()
      );

      return Response.json(
        {
          error:
            "Could not find the artwork title on the NCMA page.",
        },
        {
          status: 422,
        }
      );
    }

    const guide =
      createNCMATour(
        ncma
      );

    return Response.json({
      success: true,
      ncma,
      guide,
    });
  } catch (error) {
    console.error(
      "NCMA route error:",
      error
    );

    return Response.json(
      {
        error:
          "Could not read this NCMA artwork.",
      },
      {
        status: 500,
      }
    );
  }
}