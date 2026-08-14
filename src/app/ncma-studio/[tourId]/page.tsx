"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

/* =========================================================
   TYPES
   ========================================================= */

type Artwork = {
  id: string;
  title?: string;
  artist?: string;
  ncmaLink?: string;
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

type Tour = {
  id: string;
  name: string;
  description: string;
  duration: number;
  artworks: Artwork[];
  tourActivity?: TourActivity;
};

/* =========================================================
   LOCAL STORAGE
   ========================================================= */

const TOURS_STORAGE_KEY = "ncmaTours";

/* =========================================================
   PAGE
   ========================================================= */

export default function TourPage() {
  const params = useParams();
  const router = useRouter();

  const tourId = String(params?.tourId || "");

  const [tour, setTour] = useState<Tour | null>(null);

  const [loading, setLoading] = useState(true);

  const [generatingTour, setGeneratingTour] =
    useState(false);

  const [error, setError] = useState("");

  /* =======================================================
     LOAD TOUR
     ======================================================= */

  useEffect(() => {
    if (!tourId) {
      return;
    }

    loadTour();
  }, [tourId]);

  function loadTour() {
    try {
      setLoading(true);
      setError("");

      const stored =
        localStorage.getItem(
          TOURS_STORAGE_KEY
        );

      if (!stored) {
        setError("Tour not found.");
        return;
      }

      const parsed = JSON.parse(stored);

      if (!Array.isArray(parsed)) {
        setError("Invalid tour data.");
        return;
      }

      const found = parsed.find(
        (item: Tour) =>
          item.id === tourId
      );

      if (!found) {
        setError("Tour not found.");
        return;
      }

      /*
       * Make sure artworks is always an array.
       */
      const normalizedTour: Tour = {
        id: found.id,
        name: found.name || "NCMA Museum Tour",
        description: found.description || "",
        duration: found.duration || 50,
        artworks: Array.isArray(found.artworks)
          ? found.artworks
          : [],
        tourActivity:
          found.tourActivity,
      };

      setTour(normalizedTour);
    } catch (err) {
      console.error(
        "Could not load NCMA tour:",
        err
      );

      setError(
        "Could not load this tour."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     SAVE TOUR
     ======================================================= */

  function saveTour(updatedTour: Tour) {
    try {
      const stored =
        localStorage.getItem(
          TOURS_STORAGE_KEY
        );

      let tours: Tour[] = [];

      if (stored) {
        try {
          const parsed = JSON.parse(stored);

          if (Array.isArray(parsed)) {
            tours = parsed;
          }
        } catch {
          tours = [];
        }
      }

      const index = tours.findIndex(
        (item) =>
          item.id === updatedTour.id
      );

      if (index >= 0) {
        tours[index] = updatedTour;
      } else {
        tours.push(updatedTour);
      }

      localStorage.setItem(
        TOURS_STORAGE_KEY,
        JSON.stringify(tours)
      );

      setTour(updatedTour);
    } catch (err) {
      console.error(
        "Could not save tour:",
        err
      );

      alert(
        "Could not save the tour."
      );
    }
  }

  /* =======================================================
     UPDATE TOUR
     ======================================================= */

  function updateTour(
    changes: Partial<Tour>
  ) {
    if (!tour) {
      return;
    }

    const updatedTour: Tour = {
      ...tour,
      ...changes,
    };

    saveTour(updatedTour);
  }

  /* =======================================================
     ADD ARTWORK
     ======================================================= */

  function addArtwork() {
    if (!tour) {
      return;
    }

    const title = window.prompt(
      "Artwork title:"
    );

    if (!title?.trim()) {
      return;
    }

    const artist =
      window.prompt("Artist:") || "";

    const ncmaLink =
      window.prompt("NCMA link:") || "";

    const artwork: Artwork = {
      id: `artwork-${Date.now()}`,
      title: title.trim(),
      artist: artist.trim(),
      ncmaLink: ncmaLink.trim(),
    };

    /*
     * IMPORTANT:
     * Actually add the artwork to the
     * current tour's artwork array.
     */
    const updatedTour: Tour = {
      ...tour,

      artworks: [
        ...tour.artworks,
        artwork,
      ],

      /*
       * Existing activity is now outdated.
       */
      tourActivity: undefined,
    };

    saveTour(updatedTour);
  }

  /* =======================================================
     REMOVE ARTWORK
     ======================================================= */

  function removeArtwork(
    artworkId: string
  ) {
    if (!tour) {
      return;
    }

    const confirmed =
      window.confirm(
        "Remove this artwork from the tour?"
      );

    if (!confirmed) {
      return;
    }

    const updatedTour: Tour = {
      ...tour,

      artworks:
        tour.artworks.filter(
          (artwork) =>
            artwork.id !== artworkId
        ),

      tourActivity: undefined,
    };

    saveTour(updatedTour);
  }

  /* =======================================================
     GENERATE TOUR ACTIVITY
     ======================================================= */

  async function generateTourActivity() {
    if (!tour) {
      return;
    }

    if (tour.artworks.length === 0) {
      alert(
        "Please add at least one artwork first."
      );
      return;
    }

    setGeneratingTour(true);

    try {
      const response = await fetch(
        "/api/ncma/tour-activity",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            tour: {
              id: tour.id,
              name: tour.name,
              description:
                tour.description,
              duration:
                tour.duration,
              artworks:
                tour.artworks,
            },
          }),
        }
      );

      const result =
        await response.json();

      if (
        !response.ok ||
        !result.activity
      ) {
        alert(
          result.error ||
            "Could not create the tour activity."
        );
        return;
      }

      const updatedTour: Tour = {
        ...tour,

        tourActivity:
          result.activity as TourActivity,
      };

      saveTour(updatedTour);
    } catch (err) {
      console.error(
        "Tour activity error:",
        err
      );

      alert(
        "Could not create the tour activity."
      );
    } finally {
      setGeneratingTour(false);
    }
  }

  /* =======================================================
     LOADING
     ======================================================= */

  if (loading) {
    return (
      <main className="min-h-screen p-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-gray-500">
            Loading tour...
          </p>
        </div>
      </main>
    );
  }

  /* =======================================================
     ERROR
     ======================================================= */

  if (error || !tour) {
    return (
      <main className="min-h-screen p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-lg border border-red-200 bg-red-50 p-6">
            <p className="text-red-700">
              {error || "Tour not found."}
            </p>

            <button
              onClick={() =>
                router.push(
                  "/ncma-studio"
                )
              }
              className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-white"
            >
              Back to NCMA Studio
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <main className="min-h-screen bg-white">

      <div className="mx-auto max-w-6xl px-6 py-8">

        {/* =================================================
            HEADER
            ================================================= */}

        <div className="mb-8 flex items-center justify-between gap-4">

          <div>

            <button
              onClick={() =>
                router.push(
                  "/ncma-studio"
                )
              }
              className="mb-3 text-sm text-gray-500 hover:text-gray-900"
            >
              ← Back to NCMA Studio
            </button>

            <h1 className="text-3xl font-bold text-gray-900">
              {tour.name}
            </h1>

            {tour.description && (
              <p className="mt-2 max-w-3xl text-gray-600">
                {tour.description}
              </p>
            )}

          </div>

          <div className="rounded-lg bg-gray-100 px-4 py-3 text-sm">

            <div className="font-medium">
              Duration
            </div>

            <div className="text-gray-600">
              {tour.duration} minutes
            </div>

          </div>

        </div>

        {/* =================================================
            TOUR INFORMATION
            ================================================= */}

        <section className="mb-8 rounded-xl border bg-white p-6 shadow-sm">

          <h2 className="mb-5 text-xl font-bold">
            Tour Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Tour Name
              </label>

              <input
                type="text"
                value={tour.name}
                onChange={(event) =>
                  updateTour({
                    name:
                      event.target.value,
                  })
                }
                className="w-full rounded-lg border px-3 py-2"
              />

            </div>

            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Duration
              </label>

              <input
                type="number"
                min={1}
                value={tour.duration}
                onChange={(event) =>
                  updateTour({
                    duration:
                      Number(
                        event.target.value
                      ) || 50,
                  })
                }
                className="w-full rounded-lg border px-3 py-2"
              />

            </div>

          </div>

          <div className="mt-5">

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              value={
                tour.description
              }
              onChange={(event) =>
                updateTour({
                  description:
                    event.target.value,
                })
              }
              rows={3}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Describe the theme or purpose of this tour..."
            />

          </div>

        </section>

        {/* =================================================
            SELECTED ARTWORKS
            ================================================= */}

        <section className="mb-8 rounded-xl border bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center justify-between">

            <div>

              <h2 className="text-xl font-bold">
                Selected Artworks
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {tour.artworks.length} artwork
                {tour.artworks.length === 1
                  ? ""
                  : "s"} selected
              </p>

            </div>

            <button
              type="button"
              onClick={addArtwork}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              + Add Artwork
            </button>

          </div>

          {tour.artworks.length === 0 ? (

            <div className="rounded-lg border border-dashed p-8 text-center">

              <p className="text-gray-500">
                No artworks have been added
                yet.
              </p>

              <button
                type="button"
                onClick={addArtwork}
                className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm text-white"
              >
                Add Your First Artwork
              </button>

            </div>

          ) : (

            <div className="space-y-3">

              {tour.artworks.map(
                (
                  artwork,
                  index
                ) => (

                  <div
                    key={artwork.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >

                    <div className="flex items-start gap-4">

                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold">
                        {index + 1}
                      </div>

                      <div>

                        <h3 className="font-semibold text-gray-900">
                          {artwork.title ||
                            "Untitled artwork"}
                        </h3>

                        {artwork.artist && (
                          <p className="text-sm text-gray-500">
                            {artwork.artist}
                          </p>
                        )}

                        {artwork.ncmaLink && (
                          <a
                            href={
                              artwork.ncmaLink
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-block text-sm text-blue-600 hover:underline"
                          >
                            NCMA page ↗
                          </a>
                        )}

                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeArtwork(
                          artwork.id
                        )
                      }
                      className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>

                  </div>

                )
              )}

            </div>

          )}

        </section>

        {/* =================================================
            TOUR ACTIVITY
            ================================================= */}

        <section className="mb-8 rounded-xl border bg-gray-50 p-6">

          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>

              <h2 className="text-xl font-bold">
                Tour Activity
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                Generate an interactive activity
                based on the current artwork list.
              </p>

            </div>

            <button
              type="button"
              onClick={
                generateTourActivity
              }
              disabled={
                generatingTour ||
                tour.artworks.length === 0
              }
              className="rounded-lg bg-gray-900 px-5 py-3 font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generatingTour
                ? "Generating..."
                : "Generate Tour Activity"}
            </button>

          </div>

        </section>

        {/* =================================================
            GENERATED TOUR ACTIVITY
            ================================================= */}

        {tour.tourActivity && (

          <section className="mb-8">

            <p className="mb-4 text-sm text-gray-500">
              The tour activity was created
              from the current artwork list.
              You can regenerate it after
              changing the artworks.
            </p>

            <div className="rounded-xl border bg-gray-50 p-6">

              <h2 className="mb-6 text-2xl font-bold">
                {tour.tourActivity.title}
              </h2>

              {/* Goal */}

              <section className="mb-8">

                <h3 className="mb-2 text-lg font-semibold">
                  Goal
                </h3>

                <p className="leading-7 text-gray-700">
                  {tour.tourActivity.goal}
                </p>

              </section>

              {/* Introduction */}

              <section className="mb-8">

                <h3 className="mb-2 text-lg font-semibold">
                  Introduction
                </h3>

                <p className="leading-7 text-gray-700">
                  {
                    tour.tourActivity
                      .introduction
                  }
                </p>

              </section>

              {/* How to Lead */}

              <section className="mb-8">

                <h3 className="mb-3 text-lg font-semibold">
                  How to Lead
                </h3>

                <ol className="list-decimal space-y-2 pl-6">

                  {tour.tourActivity.howToLead.map(
                    (step, index) => (

                      <li
                        key={index}
                        className="leading-7 text-gray-700"
                      >
                        {step}
                      </li>

                    )
                  )}

                </ol>

              </section>

              {/* Artwork Connections */}

              <section className="mb-8">

                <h3 className="mb-3 text-lg font-semibold">
                  Artwork Connections
                </h3>

                <ul className="list-disc space-y-2 pl-6">

                  {tour.tourActivity.artworkConnections.map(
                    (item, index) => (

                      <li
                        key={index}
                        className="leading-7 text-gray-700"
                      >
                        {item}
                      </li>

                    )
                  )}

                </ul>

              </section>

              {/* Individual Artwork Activities */}

              <section className="mb-8">

                <h3 className="mb-5 text-xl font-bold">
                  Artwork Activities
                </h3>

                <div className="space-y-6">

                  {tour.tourActivity.artworks.map(
                    (artwork, index) => (

                      <div
                        key={
                          artwork.artworkId
                        }
                        className="rounded-xl border bg-white p-6"
                      >

                        <h4 className="text-xl font-bold">
                          {index + 1}.{" "}
                          {artwork.title}
                        </h4>

                        <p className="mb-5 text-sm text-gray-500">
                          {artwork.artist}
                        </p>

                        {/* Introduction */}

                        <div className="mb-5">

                          <h5 className="mb-2 font-semibold">
                            Introduction
                          </h5>

                          <p className="leading-7 text-gray-700">
                            {
                              artwork.introduction
                            }
                          </p>

                        </div>

                        {/* Questions */}

                        <div className="mb-5">

                          <h5 className="mb-2 font-semibold">
                            Discussion Questions
                          </h5>

                          <ol className="list-decimal space-y-2 pl-6">

                            {artwork.discussionQuestions.map(
                              (
                                question,
                                questionIndex
                              ) => (

                                <li
                                  key={
                                    questionIndex
                                  }
                                  className="leading-7 text-gray-700"
                                >
                                  {question}
                                </li>

                              )
                            )}

                          </ol>

                        </div>

                        {/* Visitor Activity */}

                        <div className="mb-5">

                          <h5 className="mb-2 font-semibold">
                            Visitor Activity
                          </h5>

                          <ol className="list-decimal space-y-2 pl-6">

                            {artwork.visitorActivity.map(
                              (
                                activity,
                                activityIndex
                              ) => (

                                <li
                                  key={
                                    activityIndex
                                  }
                                  className="leading-7 text-gray-700"
                                >
                                  {activity}
                                </li>

                              )
                            )}

                          </ol>

                        </div>

                        {/* Takeaway */}

                        <div>

                          <h5 className="mb-2 font-semibold">
                            Final Takeaway
                          </h5>

                          <ul className="list-disc space-y-2 pl-6">

                            {artwork.finalTakeaway.map(
                              (
                                takeaway,
                                takeawayIndex
                              ) => (

                                <li
                                  key={
                                    takeawayIndex
                                  }
                                  className="leading-7 text-gray-700"
                                >
                                  {takeaway}
                                </li>

                              )
                            )}

                          </ul>

                        </div>

                      </div>

                    )
                  )}

                </div>

              </section>

            </div>

          </section>

        )}

      </div>

    </main>
  );
}