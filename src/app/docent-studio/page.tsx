"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Artwork = {
  id: string;
  title: string;
  artist: string;
  ncmaLink: string;
};

export default function DocentStudioPage() {
  const router = useRouter();

  const [selected, setSelected] =
    useState<Artwork[]>([]);

  const [title, setTitle] =
    useState("");

  const [artist, setArtist] =
    useState("");

  const [ncmaLink, setNcmaLink] =
    useState("");

  /*
   * Load previously saved artworks
   */

  useEffect(() => {
    const saved =
      localStorage.getItem(
        "docentArtworks"
      );

    if (!saved) {
      return;
    }

    try {
      const parsed: Artwork[] =
        JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setSelected(parsed);
      }
    } catch (error) {
      console.error(
        "Could not load artworks:",
        error
      );
    }
  }, []);

  /*
   * Add artwork
   */

  function addArtwork() {
    const cleanTitle =
      title.trim();

    if (!cleanTitle) {
      alert(
        "Please enter artwork title."
      );
      return;
    }

    if (selected.length >= 7) {
      alert(
        "A tour can have maximum 7 artworks."
      );
      return;
    }

    const newArtwork: Artwork = {
      id:
        Date.now().toString(),

      title:
        cleanTitle,

      artist:
        artist.trim(),

      ncmaLink:
        ncmaLink.trim(),
    };

    /*
     * IMPORTANT:
     * Use the current selected array
     * and append the new artwork.
     */

    const updated = [
      ...selected,
      newArtwork,
    ];

    setSelected(updated);

    /*
     * Save immediately.
     */

    localStorage.setItem(
      "docentArtworks",
      JSON.stringify(updated)
    );

    /*
     * Clear form.
     */

    setTitle("");
    setArtist("");
    setNcmaLink("");
  }

  /*
   * Remove artwork
   */

  function removeArtwork(
    id: string
  ) {
    const updated =
      selected.filter(
        (artwork) =>
          artwork.id !== id
      );

    setSelected(updated);

    localStorage.setItem(
      "docentArtworks",
      JSON.stringify(updated)
    );
  }

  /*
   * Go to tour guide
   */

  function createTourGuide() {
    if (selected.length === 0) {
      alert(
        "Please add at least one artwork before creating the tour."
      );
      return;
    }

    /*
     * Make absolutely sure the
     * current list is saved.
     */

    localStorage.setItem(
      "docentArtworks",
      JSON.stringify(selected)
    );

    router.push(
      "/docent-studio/tour-guide"
    );
  }

  return (
    <main className="
      min-h-screen
      bg-gray-100
      p-6
    ">

      <div className="
        max-w-6xl
        mx-auto
      ">

        {/* HEADER */}

        <h1 className="
          text-3xl
          font-bold
        ">
          Docent Studio
        </h1>

        <p className="
          mt-2
          text-gray-600
        ">
          Create museum tours from NCMA artworks.
        </p>

        {/* ADD ARTWORK */}

        <section className="
          bg-white
          rounded-xl
          shadow
          p-6
          mt-6
        ">

          <h2 className="
            text-xl
            font-bold
          ">
            Add Artwork
          </h2>

          <input
            className="
              border
              rounded-lg
              p-3
              w-full
              mt-4
            "
            placeholder="Artwork title"
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
          />

          <input
            className="
              border
              rounded-lg
              p-3
              w-full
              mt-3
            "
            placeholder="Artist (optional)"
            value={artist}
            onChange={(e) =>
              setArtist(e.target.value)
            }
          />

          <input
            className="
              border
              rounded-lg
              p-3
              w-full
              mt-3
            "
            placeholder="NCMA link (optional)"
            value={ncmaLink}
            onChange={(e) =>
              setNcmaLink(e.target.value)
            }
          />

          <button
            type="button"
            onClick={addArtwork}
            className="
              mt-4
              px-6
              py-3
              bg-blue-600
              text-white
              rounded-lg
              hover:bg-blue-700
            "
          >
            + Add Artwork
          </button>

        </section>

        {/* SELECTED ARTWORKS */}

        {selected.length > 0 && (

          <section className="
            bg-white
            rounded-xl
            shadow
            p-6
            mt-6
          ">

            <h2 className="
              text-xl
              font-bold
            ">
              Selected Artworks
            </h2>

            <div className="mt-4 space-y-3">

              {selected.map(
                (artwork, index) => (

                  <div
                    key={artwork.id}
                    className="
                      border
                      rounded-lg
                      p-4
                      flex
                      justify-between
                      items-center
                    "
                  >

                    <div>

                      <h3 className="
                        font-bold
                      ">
                        {index + 1}.{" "}
                        {artwork.title}
                      </h3>

                      {artwork.artist && (
                        <p className="
                          text-sm
                          text-gray-600
                          mt-1
                        ">
                          {artwork.artist}
                        </p>
                      )}

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeArtwork(
                          artwork.id
                        )
                      }
                      className="
                        text-red-600
                        hover:underline
                      "
                    >
                      Remove
                    </button>

                  </div>

                )
              )}

            </div>

          </section>

        )}

        {/* DONE */}

        <button
          type="button"
          onClick={createTourGuide}
          disabled={
            selected.length === 0
          }
          className="
            mt-6
            px-8
            py-3
            bg-green-600
            text-white
            rounded-lg
            hover:bg-green-700
            disabled:bg-gray-400
            disabled:cursor-not-allowed
          "
        >
          Done → Create Tour Guide
        </button>

      </div>

    </main>
  );
}

