type Artwork = {
  id: string;
  title?: string;
  artist?: string;
  ncmaLink?: string;
  keyIdeas?: string;
};

type Tour = {
  id?: string;
  name?: string;
  description?: string;
  duration?: number;
  artworks: Artwork[];
};

type ArtworkActivity = {
  artworkId: string;
  title: string;
  artist: string;
  introduction: string;
  discussionQuestions: string[];
  visitorActivity: string[];
  finalTakeaway: string[];
};

type TourActivity = {
  title: string;
  goal: string;
  introduction: string;
  howToLead: string[];
  artworkConnections: string[];
  artworks: ArtworkActivity[];
};

/* =========================================================
   CREATE TOUR ACTIVITY
   ========================================================= */

function createTourActivity(
  tour: Tour
): TourActivity {
  const artworks = tour.artworks;

  const tourTitle =
    tour.name ||
    "NCMA Museum Tour";

  const duration =
    tour.duration || 50;

  const minutesPerArtwork =
    Math.max(
      3,
      Math.floor(
        duration /
          Math.max(
            artworks.length,
            1
          )
      )
    );

  /* =======================================================
     INDIVIDUAL ARTWORK ACTIVITIES
     ======================================================= */

  const artworkActivities: ArtworkActivity[] =
    artworks.map(
      (artwork) => {
        const artworkTitle =
          artwork.title ||
          "Unknown artwork";

        const artist =
          artwork.artist ||
          "Unknown artist";

        return {
          artworkId:
            artwork.id,

          title:
            artworkTitle,

          artist,

          introduction:
            artwork.keyIdeas ||
            `Give visitors ${minutesPerArtwork} minutes to look carefully at "${artworkTitle}". ` +
            `Begin by asking what they notice before providing additional information. ` +
            `Encourage visitors to describe specific visual details such as pose, gesture, ` +
            `facial expression, objects, color, texture, composition, or space.`,

          discussionQuestions: [
            `What do you notice first when you look at "${artworkTitle}"?`,

            `Which detail attracts your attention most strongly? Why?`,

            `What do you think is happening in this artwork? What visual evidence supports your idea?`,

            `How do the figures, objects, gestures, or surrounding space help communicate an idea or feeling?`,

            `What question would you ask about this artwork if you could learn one more thing about it?`,
          ],

          visitorActivity: [
            `Choose one detail in "${artworkTitle}" that you think is important.`,

            `Ask each visitor to silently study that detail for a few seconds.`,

            `Ask visitors to complete this sentence: "I think this detail is important because..."`,

            `Invite two or three visitors to share their observations.`,

            `Ask the group: "Can we find a similar visual idea somewhere else in the tour?"`,

            `Use the visitors' observations to connect this artwork with the other selected artworks.`,
          ],

          finalTakeaway: [
            `You do not need to know the answer before looking at an artwork.`,

            `Careful observation can be the beginning of interpretation.`,

            `Before moving to the next stop, ask visitors to remember one detail from "${artworkTitle}" that they do not want to forget.`,
          ],
        };
      }
    );

  /* =======================================================
     ARTWORK CONNECTIONS
     ======================================================= */

  /*
   * IMPORTANT:
   *
   * Do NOT add:
   *
   * "The selected artworks are:"
   *
   * The list starts directly with:
   *
   * 1. Artwork — Artist
   * 2. Artwork — Artist
   * 3. Artwork — Artist
   *
   * There is NO "." before the number.
   */

  const artworkNames = artworks.map(
    (artwork) =>
      `${artwork.title || "Unknown artwork"}${
        artwork.artist
          ? ` — ${artwork.artist}`
          : ""
      }`
  );

  return {
    title:
      `${tourTitle}: Look, Connect, Discover`,

    goal:
      `Help visitors actively look at the selected NCMA artworks and discover connections through observation, storytelling, and discussion.`,

    introduction:
      `Today we will explore ${artworks.length} artworks from the NCMA collection. Rather than simply listening to information about each artwork, we will use our eyes and our questions to discover connections between the works.`,

    howToLead: [
      `Give visitors 20–30 seconds to look silently at each artwork.`,

      `Ask: "What do you notice first?"`,

      `Invite visitors to identify one specific visual detail.`,

      `Ask how that detail might contribute to the story, mood, or meaning.`,

      `Connect the visitors' observations to the next artwork.`,

      `Encourage visitors to describe what they see before giving historical information.`,
    ],

    artworkConnections: [
      `Ask visitors to compare the artworks as a group.`,

      `Which artwork attracts your attention most quickly?`,

      `Which artwork tells the clearest story?`,

      `Which artwork requires you to look longer before you understand what is happening?`,

      `How do artists use pose, gesture, facial expression, objects, or space to communicate ideas?`,

      `What similarities do you notice?`,

      `What differences seem especially important?`,

      `Use the visitors' observations as the starting point for explaining connections between the artworks.`,
    ],

    artworks:
      artworkActivities,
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
      await request.json();

    const tour =
      body.tour as Tour;

    if (
      !tour ||
      !Array.isArray(
        tour.artworks
      )
    ) {
      return Response.json(
        {
          error:
            "Tour artworks are required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      tour.artworks.length === 0
    ) {
      return Response.json(
        {
          error:
            "Please add at least one artwork.",
        },
        {
          status: 400,
        }
      );
    }

    const activity =
      createTourActivity(
        tour
      );

    return Response.json({
      success: true,
      activity,
    });
  } catch (error) {
    console.error(
      "Tour activity API error:",
      error
    );

    return Response.json(
      {
        error:
          "Could not create the tour activity.",
      },
      {
        status: 500,
      }
    );
  }
}