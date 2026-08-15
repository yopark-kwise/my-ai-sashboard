"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Artwork = {
  id: string;
  title: string;
  artist: string;
  ncmaLink: string;
  imageUrl?: string;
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

export default function TourGuidePage() {
  const router = useRouter();

  const [artworks, setArtworks] =
    useState<Artwork[]>([]);

  const [guides, setGuides] =
    useState<Record<string, Guide>>({});

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [generating, setGenerating] =
    useState(false);

  /*
   * Load saved NCMA artworks and guides.
   */

  useEffect(() => {
    const savedArtworks =
      localStorage.getItem("ncmaArtworks");

    if (savedArtworks) {
      try {
        const parsed: Artwork[] =
          JSON.parse(savedArtworks);

        setArtworks(parsed);

        if (parsed.length > 0) {
          setSelectedId(parsed[0].id);

          // Refresh NCMA images for existing artworks
          parsed.forEach(async (artwork) => {
            if (!artwork.imageUrl && artwork.ncmaLink) {
              try {
                const response = await fetch("/api/ncma", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    ncmaLink: artwork.ncmaLink,
                  }),
                });

                if (!response.ok) {
                  return;
                }

                const data = await response.json();

                if (data.ncma?.imageUrl) {
                  setArtworks((current) => {
                    const updated = current.map((item) =>
                      item.id === artwork.id
                        ? {
                            ...item,
                            title:
                              data.ncma.title || item.title,
                            artist:
                              data.ncma.artist || item.artist,
                            imageUrl:
                              data.ncma.imageUrl,
                          }
                        : item
                    );

                    localStorage.setItem(
                      "ncmaArtworks",
                      JSON.stringify(updated)
                    );

                    return updated;
                  });
                }
              } catch {
                // Leave the artwork unchanged if the image cannot be retrieved.
              }
            }
          });
        }
      } catch (error) {
        console.error(
          "Could not read NCMA artworks:",
          error
        );
      }
    }

    const savedGuides =
      localStorage.getItem("ncmaTours");

    if (savedGuides) {
      try {
        setGuides(
          JSON.parse(savedGuides)
        );
      } catch (error) {
        console.error(
          "Could not read NCMA tours:",
          error
        );
      }
    }
  }, []);

  /*
   * Generate one NCMA tour.
   */

  async function generateGuide(
    artwork: Artwork
  ) {
    setGenerating(true);

    try {
      const response =
        await fetch("/api/ncma", {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({
            ncmaLink:
              artwork.ncmaLink
          })
        });

      const data =
        await response.json();

      if (!response.ok) {
        alert(
          "Could not read the NCMA artwork."
        );
        return;
      }

      /*
       * Update the artwork with the
       * NCMA image URL.
       */

      if (
        data.ncma?.imageUrl
      ) {
        const updatedArtworks =
          artworks.map(
            (item) =>
              item.id === artwork.id
                ? {
                    ...item,
                    title:
                      data.ncma.title ||
                      item.title,
                    artist:
                      data.ncma.artist || "",
                    nationality:
                      data.ncma.artist
                        ? data.ncma.nationality || ""
                        : "",
                    birthDeath:
                      data.ncma.artist
                        ? data.ncma.birthDeath || ""
                        : "",
                    imageUrl:
                      data.ncma.imageUrl
                  }
                : item
          );

        setArtworks(
          updatedArtworks
        );

        localStorage.setItem(
          "ncmaArtworks",
          JSON.stringify(
            updatedArtworks
          )
        );
      }

      /*
       * Save the generated tour.
       */

      if (data.guide) {
        const updatedGuides = {
          ...guides,
          [artwork.id]:
            data.guide
        };

        setGuides(
          updatedGuides
        );

        localStorage.setItem(
          "ncmaTours",
          JSON.stringify(
            updatedGuides
          )
        );
      }

      setSelectedId(
        artwork.id
      );

    } catch (error) {
      console.error(
        "NCMA tour error:",
        error
      );

      /*
       * Don't show a technical error.
       */

    } finally {
      setGenerating(false);
    }
  }

  /*
   * Delete only the tour guide.
   */

  function deleteGuide(
    artworkId: string
  ) {
    const artwork =
      artworks.find(
        (item) =>
          item.id === artworkId
      );

    const confirmed =
      window.confirm(
        `Delete the tour guide for "${artwork?.title || "this artwork"}"?`
      );

    if (!confirmed) {
      return;
    }

    const updatedGuides = {
      ...guides
    };

    delete updatedGuides[
      artworkId
    ];

    setGuides(
      updatedGuides
    );

    localStorage.setItem(
      "ncmaTours",
      JSON.stringify(
        updatedGuides
      )
    );
  }

  function moveArtworkUp(index: number) {
    if (index === 0) {
      return;
    }

    const updatedArtworks = [...artworks];

    [
      updatedArtworks[index - 1],
      updatedArtworks[index],
    ] = [
      updatedArtworks[index],
      updatedArtworks[index - 1],
    ];

    setArtworks(updatedArtworks);

    localStorage.setItem(
      "ncmaArtworks",
      JSON.stringify(updatedArtworks)
    );
  }

  function moveArtworkDown(index: number) {
    if (index === artworks.length - 1) {
      return;
    }

    const updatedArtworks = [...artworks];

    [
      updatedArtworks[index],
      updatedArtworks[index + 1],
    ] = [
      updatedArtworks[index + 1],
      updatedArtworks[index],
    ];

    setArtworks(updatedArtworks);

    localStorage.setItem(
      "ncmaArtworks",
      JSON.stringify(updatedArtworks)
    );
  }

  const selectedArtwork =
    artworks.find(
      (artwork) =>
        artwork.id ===
        selectedId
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
            NCMA Tour Guide
          </h1>

          <p className="mt-2 text-gray-600">
            Your NCMA artwork tours
          </p>

          <button
            type="button"
            onClick={() =>
              router.push(
                "/ncma-studio"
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
            ← Back to NCMA Studio
          </button>

        </div>

      </header>

      {/* MAIN */}

      <div className="max-w-7xl mx-auto p-6">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ARTWORK LIST */}

          <section className="lg:col-span-1">

            <div className="bg-white rounded-xl shadow p-6">

              <h2 className="text-xl font-bold">
                NCMA Tours
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Click an artwork to jump to it.
              </p>

              <div className="mt-6 space-y-6">

                {artworks.map(
                  (artwork, index) => {

                    const hasGuide =
                      !!guides[
                        artwork.id
                      ];

                    const isSelected =
                      selectedId ===
                      artwork.id;

                    return (
                      <div
                        key={
                          artwork.id
                        }
                        className={`
                          rounded-xl
                          border
                          overflow-hidden
                          transition
                          ${
                            isSelected
                              ? "border-blue-500 ring-2 ring-blue-100"
                              : "border-gray-200"
                          }
                        `}
                      >

                        {/* IMAGE / SELECT */}

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedId(
                              artwork.id
                            )
                          }
                          className="w-full text-left"
                        >

                          {artwork.imageUrl ? (
                            <img
                              src={
                                artwork.imageUrl
                              }
                              alt={
                                artwork.title
                              }
                              className="
                                w-full
                                h-56
                                object-contain
                                bg-gray-100
                              "
                            />
                          ) : (
                            <div
                              className="
                                w-full
                                h-56
                                bg-gray-100
                                flex
                                items-center
                                justify-center
                                text-gray-400
                              "
                            >
                              NCMA image
                              unavailable
                            </div>
                          )}

                          <div className="p-4">

                            <div className="font-semibold text-lg">
                              {index + 1}.{" "}
                              {artwork.title}
                            </div>

                            {artwork.artist && (
                              <div className="mt-1 text-sm text-gray-500">
                                {artwork.artist}
                              </div>
                            )}

                            {/* MOVE ARTWORK */}
                            <div className="mt-3 flex gap-2">

                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  moveArtworkUp(index);
                                }}
                                className="
                                  px-3
                                  py-1
                                  text-sm
                                  border
                                  rounded
                                  hover:bg-gray-50
                                  disabled:opacity-30
                                  disabled:cursor-not-allowed
                                "
                              >
                                ↑ Move Up
                              </button>

                              <button
                                type="button"
                                disabled={index === artworks.length - 1}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  moveArtworkDown(index);
                                }}
                                className="
                                  px-3
                                  py-1
                                  text-sm
                                  border
                                  rounded
                                  hover:bg-gray-50
                                  disabled:opacity-30
                                  disabled:cursor-not-allowed
                                "
                              >
                                ↓ Move Down
                              </button>

                            </div>

                            <div className="mt-2">

                              {hasGuide ? (
                                <span className="text-green-600 text-sm font-medium">
                                  ✓ Guide generated
                                </span>
                              ) : (
                                <span className="text-gray-500 text-sm">
                                  Guide not generated
                                </span>
                              )}

                            </div>

                          </div>

                        </button>

                      </div>
                    );
                  }
                )}

              </div>

              {/* ADD MORE */}

              <button
                type="button"
                onClick={() =>
                  router.push(
                    "/ncma-studio"
                  )
                }
                className="
                  mt-6
                  w-full
                  px-4
                  py-3
                  border
                  border-gray-300
                  rounded-lg
                  hover:bg-gray-50
                  font-medium
                "
              >
                + Add More Artworks
              </button>

            </div>

          </section>

          {/* TOUR */}

          <section className="lg:col-span-2">

            {!selectedArtwork ? (

              <div className="bg-white rounded-xl shadow p-8">
                <p className="text-gray-500">
                  Select an NCMA artwork.
                </p>
              </div>

            ) : (

              <div className="bg-white rounded-xl shadow overflow-hidden">

                {/* LARGE IMAGE */}

                {selectedArtwork.imageUrl && (
                  <div className="bg-gray-100 p-6">

                    <img
                      src={
                        selectedArtwork.imageUrl
                      }
                      alt={
                        selectedArtwork.title
                      }
                      className="
                        w-full
                        max-h-[500px]
                        object-contain
                        rounded-lg
                      "
                    />

                  </div>
                )}

                <div className="p-8">

                  <h2 className="text-3xl font-bold">
                    {
                      selectedArtwork.title
                    }
                  </h2>

                  {selectedArtwork.artist && (
                    <p className="mt-2 text-gray-600">
                      Artist:{" "}
                      {
                        selectedArtwork.artist
                      }
                    </p>
                  )}

                  {!selectedGuide ? (

                    <div className="mt-8">

                      <p className="text-gray-500">
                        No tour guide has
                        been generated
                        for this artwork yet.
                      </p>

                      <button
                        type="button"
                        disabled={
                          generating
                        }
                        onClick={() =>
                          generateGuide(
                            selectedArtwork
                          )
                        }
                        className="
                          mt-5
                          px-6
                          py-3
                          bg-blue-600
                          text-white
                          rounded-lg
                          hover:bg-blue-700
                          disabled:opacity-50
                        "
                      >
                        {generating
                          ? "Creating Tour..."
                          : "✨ Create NCMA Tour"}
                      </button>

                    </div>

                  ) : (

                    <div className="mt-8 space-y-8">

                      <div>

                        <div className="text-sm font-semibold text-blue-600 uppercase">
                          Theme
                        </div>

                        <h3 className="mt-2 text-2xl font-bold">
                          {
                            selectedGuide.theme
                          }
                        </h3>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Introduction
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.introduction
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          👀 Look
                        </h3>

                        <ul className="mt-3 list-disc pl-6 space-y-2 text-gray-700">

                          {selectedGuide.look.map(
                            (
                              question,
                              index
                            ) => (
                              <li
                                key={
                                  index
                                }
                              >
                                {
                                  question
                                }
                              </li>
                            )
                          )}

                        </ul>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Discussion
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.discussion
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          🎭 Activity
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.activity
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Artist / Historical Context
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.artistInfo
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Composition
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.composition
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Light
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.light
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Color
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.color
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Texture
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.texture
                          }
                        </p>

                      </div>

                      <div>

                        <h3 className="text-xl font-bold">
                          Style
                        </h3>

                        <p className="mt-3 text-gray-700 leading-7">
                          {
                            selectedGuide.style
                          }
                        </p>

                      </div>

                      <div className="border-t pt-6">

                        <h3 className="text-xl font-bold">
                          🎯 Takeaway
                        </h3>

                        <p className="mt-3 text-gray-800 font-medium leading-7">
                          {
                            selectedGuide.takeaway
                          }
                        </p>

                      </div>

                      {/* DELETE */}

                      <div className="border-t pt-6">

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
                            border
                            border-red-300
                            text-red-600
                            rounded-lg
                            hover:bg-red-50
                          "
                        >
                          Delete Tour Guide
                        </button>

                      </div>

                    </div>

                  )}

                </div>

              </div>

            )}

          </section>

        </div>

      </div>

    </main>
  );
}

