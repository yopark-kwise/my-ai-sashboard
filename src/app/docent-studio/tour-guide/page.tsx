"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Artwork = {
  id: string;
  title: string;
  artist: string;
  ncmaLink: string;
};

type Guide = {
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

export default function TourGuidePage() {
  const router = useRouter();

  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [guides, setGuides] = useState<Record<string, Guide>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  /*
   * Load artworks and saved guides
   */

  useEffect(() => {
    const savedArtworks =
      localStorage.getItem("docentArtworks");

    if (savedArtworks) {
      try {
        const parsed: Artwork[] =
          JSON.parse(savedArtworks);

        setArtworks(parsed);

        if (parsed.length > 0) {
          setSelectedId(parsed[0].id);
        }
      } catch (error) {
        console.error(
          "Could not read artworks:",
          error
        );
      }
    }

    const savedGuides =
      localStorage.getItem("docentGuides");

    if (savedGuides) {
      try {
        setGuides(
          JSON.parse(savedGuides)
        );
      } catch (error) {
        console.error(
          "Could not read saved guides:",
          error
        );
      }
    }
  }, []);

  /*
   * Create local guide.
   *
   * This does NOT call OpenAI.
   * It lets us develop the application
   * without API credits.
   */

  function createLocalGuide(
    artwork: Artwork
  ): Guide {
    return {
      theme:
        "Discovery and Interpretation",

      introduction:
        `"${artwork.title}" invites us to slow down and look carefully. Before we learn more about the artwork, let's begin with what we can actually see. What catches your attention first?`,

      look: [
        "What do you notice first?",
        "Where does your eye go next?",
        "What details seem especially important?",
        "What do you notice about the figures, objects, or space?",
      ],

      discussion:
        `Let's think about what we see in "${artwork.title}". How might the subject and visual choices communicate an idea, story, or emotion? What do you think the artist wanted viewers to notice?`,

      activity:
        `Take 30 seconds to choose one detail in "${artwork.title}" that you think is important. Share your detail with the group and explain why you chose it.`,

      artistInfo:
        artwork.artist
          ? `The artist supplied for this artwork is ${artwork.artist}. Additional historical information can be added when reliable artwork information is available.`
          : "The artist was not supplied. Artist information can be added when reliable artwork information is available.",

      composition:
        "Look at how the figures, objects, and empty spaces are arranged. Notice the main visual focus and how your eye moves through the artwork.",

      light:
        "Look for areas of light and shadow. Consider how differences in brightness help emphasize important parts of the artwork.",

      color:
        "Notice the dominant colors and any areas of strong contrast. Think about how the colors affect the mood and visual emphasis.",

      texture:
        "Look for visible or implied textures. Consider how different surfaces appear to feel, such as fabric, skin, stone, metal, or pottery.",

      style:
        "Consider the shapes, lines, proportions, details, and techniques used by the artist. These choices help communicate the subject and period of the artwork.",

      takeaway:
        "Look closely first. Your own observations can help you discover the story, meaning, and artistic choices contained in an artwork.",
    };
  }

  /*
   * Generate guide for ONE artwork.
   */

  function generateGuide(artwork: Artwork) {
    setGenerating(true);

    const newGuide =
      createLocalGuide(artwork);

    const updatedGuides = {
      ...guides,
      [artwork.id]: newGuide,
    };

    setGuides(updatedGuides);

    localStorage.setItem(
      "docentGuides",
      JSON.stringify(updatedGuides)
    );

    setSelectedId(artwork.id);

    setTimeout(() => {
      setGenerating(false);
    }, 500);
  }

  /*
   * Delete only the guide.
   * The artwork remains.
   */

  function deleteGuide(artworkId: string) {
    const artwork = artworks.find(
      (item) => item.id === artworkId
    );

    const confirmed = window.confirm(
      `Delete the AI guide for "${artwork?.title || "this artwork"}"?`
    );

    if (!confirmed) {
      return;
    }

    const updatedGuides = {
      ...guides,
    };

    delete updatedGuides[artworkId];

    setGuides(updatedGuides);

    localStorage.setItem(
      "docentGuides",
      JSON.stringify(updatedGuides)
    );
  }

  /*
   * Find currently selected artwork.
   */

  const selectedArtwork =
    artworks.find(
      (artwork) =>
        artwork.id === selectedId
    );

  const selectedGuide =
    selectedId
      ? guides[selectedId]
      : undefined;

  return (
    <main className="min-h-screen bg-gray-100">

      {/* HEADER */}

      <header className="bg-white border-b">

        <div className="max-w-7xl mx-auto p-6">

          <h1 className="text-3xl font-bold">
            AI Docent Tour Guide
          </h1>

          <p className="mt-2 text-gray-600">
            Your NCMA artwork tour
          </p>

          <button
            type="button"
            onClick={() =>
              router.push(
                "/docent-studio"
              )
            }
            className="
              mt-5
              px-5
              py-2
              bg-gray-700
              text-white
              rounded-lg
              hover:bg-gray-800
            "
          >
            ← Back to Docent Studio
          </button>

        </div>

      </header>

      {/* MAIN */}

      <div className="
        max-w-7xl
        mx-auto
        p-6
      ">

        {artworks.length === 0 ? (

          <section className="
            bg-white
            rounded-xl
            shadow
            p-8
          ">

            <h2 className="text-xl font-bold">
              No artworks yet
            </h2>

            <p className="
              mt-3
              text-gray-600
            ">
              Add artworks from Docent Studio
              to create your tour.
            </p>

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/docent-studio"
                )
              }
              className="
                mt-5
                px-5
                py-2
                bg-blue-600
                text-white
                rounded-lg
                hover:bg-blue-700
              "
            >
              Add Artwork
            </button>

          </section>

        ) : (

          <div className="
            grid
            grid-cols-1
            md:grid-cols-[280px_1fr]
            gap-6
          ">

            {/* TOUR NAVIGATION */}

            <aside className="
              bg-white
              rounded-xl
              shadow
              p-5
              h-fit
              md:sticky
              md:top-6
            ">

              <h2 className="text-lg font-bold">
                Tour Artworks
              </h2>

              <p className="
                text-sm
                text-gray-500
                mt-1
              ">
                Click an artwork to jump to it.
              </p>

              <div className="
                mt-4
                space-y-2
              ">

                {artworks.map(
                  (artwork, index) => {

                    const hasGuide =
                      !!guides[artwork.id];

                    const isSelected =
                      selectedId === artwork.id;

                    return (
                      <button
                        key={artwork.id}
                        type="button"
                        onClick={() =>
                          setSelectedId(
                            artwork.id
                          )
                        }
                        className={`
                          w-full
                          text-left
                          rounded-lg
                          p-3
                          border
                          transition
                          ${
                            isSelected
                              ? "bg-blue-50 border-blue-500"
                              : "bg-white border-gray-200 hover:bg-gray-50"
                          }
                        `}
                      >

                        <div className="
                          flex
                          items-start
                          gap-2
                        ">

                          <span className="
                            font-bold
                            text-gray-500
                          ">
                            {index + 1}.
                          </span>

                          <span className="
                            flex-1
                            font-medium
                          ">
                            {artwork.title}
                          </span>

                        </div>

                        <div className="
                          text-xs
                          mt-2
                          ml-5
                        ">

                          {hasGuide ? (

                            <span className="
                              text-green-600
                            ">
                              ✓ Guide generated
                            </span>

                          ) : (

                            <span className="
                              text-gray-400
                            ">
                              Guide not generated
                            </span>

                          )}

                        </div>

                      </button>
                    );
                  }
                )}

              </div>

              <button
                type="button"
                onClick={() =>
                  router.push(
                    "/docent-studio"
                  )
                }
                className="
                  w-full
                  mt-5
                  px-4
                  py-2
                  border
                  rounded-lg
                  hover:bg-gray-50
                "
              >
                + Add More Artworks
              </button>

            </aside>

            {/* ARTWORK GUIDE */}

            <section>

              {selectedArtwork && (

                <div className="
                  bg-white
                  rounded-xl
                  shadow
                  p-6
                ">

                  {/* ARTWORK HEADER */}

                  <h2 className="
                    text-2xl
                    font-bold
                  ">
                    {selectedArtwork.title}
                  </h2>

                  {selectedArtwork.artist && (

                    <p className="
                      mt-2
                      text-gray-600
                    ">
                      <strong>
                        Artist:
                      </strong>{" "}
                      {selectedArtwork.artist}
                    </p>

                  )}

                  {selectedArtwork.ncmaLink && (

                    <div className="mt-2">

                      <a
                        href={
                          selectedArtwork.ncmaLink
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="
                          text-blue-600
                          underline
                        "
                      >
                        View NCMA Artwork
                      </a>

                    </div>

                  )}

                  {/* GENERATE */}

                  {!selectedGuide && (

                    <div className="
                      mt-6
                      bg-gray-50
                      rounded-lg
                      p-5
                    ">

                      <p className="
                        text-gray-600
                      ">
                        No AI guide has been
                        generated for this artwork yet.
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          generateGuide(
                            selectedArtwork
                          )
                        }
                        disabled={generating}
                        className="
                          mt-4
                          px-6
                          py-3
                          bg-purple-600
                          text-white
                          rounded-lg
                          hover:bg-purple-700
                          disabled:bg-gray-400
                        "
                      >
                        {generating
                          ? "Generating..."
                          : "✨ Generate AI Tour Guide"}
                      </button>

                    </div>

                  )}

                  {/* GUIDE */}

                  {selectedGuide && (

                    <div className="mt-6">

                      {/* THEME */}

                      <div className="
                        bg-purple-50
                        rounded-lg
                        p-5
                      ">

                        <h3 className="
                          font-bold
                          text-lg
                        ">
                          Theme
                        </h3>

                        <p className="mt-2">
                          {selectedGuide.theme}
                        </p>

                      </div>

                      {/* INTRODUCTION */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        Introduction
                      </h3>

                      <p className="
                        mt-2
                        text-gray-700
                      ">
                        {selectedGuide.introduction}
                      </p>

                      {/* LOOK */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        👀 Look
                      </h3>

                      <ul className="
                        list-disc
                        ml-6
                        mt-2
                        space-y-2
                        text-gray-700
                      ">

                        {selectedGuide.look.map(
                          (question, index) => (
                            <li key={index}>
                              {question}
                            </li>
                          )
                        )}

                      </ul>

                      {/* DISCUSSION */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        Discussion
                      </h3>

                      <p className="
                        mt-2
                        text-gray-700
                      ">
                        {selectedGuide.discussion}
                      </p>

                      {/* ACTIVITY */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        🎭 Activity
                      </h3>

                      <div className="
                        bg-yellow-50
                        rounded-lg
                        p-5
                        mt-2
                      ">

                        <p className="text-gray-700">
                          {selectedGuide.activity}
                        </p>

                      </div>

                      {/* ARTIST */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        Painter / Artist
                      </h3>

                      <p className="
                        mt-2
                        text-gray-700
                      ">
                        {selectedGuide.artistInfo}
                      </p>

                      {/* ART ANALYSIS */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        Art Analysis
                      </h3>

                      <div className="
                        mt-3
                        space-y-3
                        text-gray-700
                      ">

                        <p>
                          <strong>
                            Composition:
                          </strong>{" "}
                          {selectedGuide.composition}
                        </p>

                        <p>
                          <strong>
                            Light:
                          </strong>{" "}
                          {selectedGuide.light}
                        </p>

                        <p>
                          <strong>
                            Color:
                          </strong>{" "}
                          {selectedGuide.color}
                        </p>

                        <p>
                          <strong>
                            Texture:
                          </strong>{" "}
                          {selectedGuide.texture}
                        </p>

                        <p>
                          <strong>
                            Style:
                          </strong>{" "}
                          {selectedGuide.style}
                        </p>

                      </div>

                      {/* TAKEAWAY */}

                      <h3 className="
                        font-bold
                        text-lg
                        mt-6
                      ">
                        🎯 Takeaway
                      </h3>

                      <p className="
                        mt-2
                        text-gray-700
                        font-medium
                      ">
                        {selectedGuide.takeaway}
                      </p>

                      {/* DELETE */}

                      <div className="
                        mt-8
                        pt-5
                        border-t
                      ">

                        <button
                          type="button"
                          onClick={() =>
                            deleteGuide(
                              selectedArtwork.id
                            )
                          }
                          className="
                            px-5
                            py-2
                            text-red-600
                            border
                            border-red-300
                            rounded-lg
                            hover:bg-red-50
                          "
                        >
                          🗑 Delete AI Guide
                        </button>

                      </div>

                    </div>

                  )}

                </div>

              )}

            </section>

          </div>

        )}

      </div>

    </main>
  );
}
