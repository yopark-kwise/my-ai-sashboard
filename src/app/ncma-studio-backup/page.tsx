"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type NCMAArtwork = {
  id: string;
  ncmaLink: string;
  title?: string;
  artist?: string;
  imageUrl?: string;
};

export default function NCMAStudioPage() {
  const router = useRouter();

  const [artworks, setArtworks] =
    useState<NCMAArtwork[]>([]);

  const [ncmaLink, setNcmaLink] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  /*
   * Load saved NCMA artwork links
   */

  useEffect(() => {
    const saved =
      localStorage.getItem("ncmaArtworks");

    if (!saved) {
      return;
    }

    try {
      const parsed =
        JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setArtworks(parsed);
      }
    } catch {
      // Keep the page usable if saved data is bad.
    }
  }, []);

  /*
   * Add NCMA artwork link
   */

  async function addNCMAArtwork() {
    const link =
      ncmaLink.trim();

    if (!link) {
      alert(
        "Please enter an NCMA artwork link."
      );
      return;
    }

    /*
     * Validate URL
     */

    let url: URL;

    try {
      url = new URL(link);
    } catch {
      alert(
        "Please enter a valid NCMA artwork link."
      );
      return;
    }

    /*
     * Make sure this is an NCMA domain
     */

    const hostname =
      url.hostname.toLowerCase();

    const isNCMA =
      hostname ===
        "learn.ncartmuseum.org" ||
      hostname ===
        "ncartmuseum.org" ||
      hostname.endsWith(
        ".ncartmuseum.org"
      );

    if (!isNCMA) {
      alert(
        "Please enter an NCMA artwork link from ncartmuseum.org."
      );
      return;
    }

    /*
     * Prevent duplicate links
     */

    const duplicate =
      artworks.some(
        (artwork) =>
          artwork.ncmaLink === link
      );

    if (duplicate) {
      alert(
        "This NCMA artwork has already been added."
      );
      return;
    }

    setLoading(true);

    try {
      /*
       * Ask our local NCMA API to read
       * the NCMA webpage.
       *
       * This does NOT call OpenAI.
       */

      const response =
        await fetch("/api/ncma", {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            ncmaLink: link,
          }),
        });

      const result =
        await response.json();

      if (
        !response.ok ||
        !result.success ||
        !result.ncma
      ) {
        alert(
          "Could not read this NCMA artwork. Please try again."
        );
        return;
      }

      /*
       * Save the information discovered
       * from the NCMA page.
       */

      const newArtwork: NCMAArtwork = {
        id: Date.now().toString(),
        ncmaLink: link,
        title:
          result.ncma.title || "",
        artist:
          result.ncma.artist || "",
        imageUrl:
          result.ncma.imageUrl || "",
      };

      const updated = [
        ...artworks,
        newArtwork,
      ];

      setArtworks(updated);

      localStorage.setItem(
        "ncmaArtworks",
        JSON.stringify(updated)
      );

      setNcmaLink("");

    } catch {
      alert(
        "Could not read this NCMA artwork. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * Remove an artwork
   */

  function removeArtwork(
    id: string
  ) {
    const updated =
      artworks.filter(
        (artwork) =>
          artwork.id !== id
      );

    setArtworks(updated);

    localStorage.setItem(
      "ncmaArtworks",
      JSON.stringify(updated)
    );
  }

  /*
   * Create NCMA tour
   */

  function createTour() {
    if (artworks.length === 0) {
      return;
    }

    localStorage.setItem(
      "ncmaArtworks",
      JSON.stringify(artworks)
    );

    router.push(
      "/ncma-studio/tour-guide"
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
          NCMA Studio
        </h1>

        <p className="
          mt-2
          text-gray-600
        ">
          Create museum tours from NCMA artworks.
        </p>

        {/* ADD NCMA ARTWORK */}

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
            Add NCMA Artwork Link
          </h2>

          <p className="
            mt-2
            text-gray-600
          ">
            Paste an NCMA artwork webpage link.
            NCMA Studio will read the artwork
            information from the page.
          </p>

          <input
            type="url"
            value={ncmaLink}
            onChange={(e) =>
              setNcmaLink(e.target.value)
            }
            placeholder="https://learn.ncartmuseum.org/artwork/..."
            className="
              w-full
              mt-4
              border
              rounded-lg
              p-3
            "
          />

          <button
            type="button"
            onClick={addNCMAArtwork}
            disabled={loading}
            className="
              mt-4
              px-6
              py-3
              bg-blue-600
              text-white
              rounded-lg
              hover:bg-blue-700
              disabled:bg-gray-400
              disabled:cursor-not-allowed
            "
          >
            {loading
              ? "Reading NCMA Artwork..."
              : "+ Add NCMA Artwork Link"}
          </button>

        </section>

        {/* SELECTED ARTWORKS */}

        {artworks.length > 0 && (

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
              Selected NCMA Artworks
            </h2>

            <div className="
              mt-4
              space-y-3
            ">

              {artworks.map((artwork, index) => (
                <div
                  key={artwork.id}
                  className="border rounded-lg p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">

                    {artwork.imageUrl && (
                      <img
                        src={artwork.imageUrl}
                        alt={artwork.title || "NCMA artwork"}
                        className="w-20 h-20 object-cover rounded-lg border"
                      />
                    )}

                    <div className="flex-1 min-w-0">

                      <p className="font-bold">
                        {index + 1}.{" "}
                        {artwork.title || "NCMA Artwork"}
                      </p>

                      {artwork.artist && (
                        <p className="mt-1 text-sm text-gray-600">
                          {artwork.artist}
                        </p>
                      )}

                      <p className="mt-1 text-sm text-gray-500 break-all">
                        {artwork.ncmaLink}
                      </p>

                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeArtwork(artwork.id)}
                    className="text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

          </section>

        )}

        {/* CREATE TOUR */}

        <button
          type="button"
          onClick={createTour}
          disabled={
            artworks.length === 0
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
          Done → Create NCMA Tour
        </button>

      </div>

    </main>
  );
}