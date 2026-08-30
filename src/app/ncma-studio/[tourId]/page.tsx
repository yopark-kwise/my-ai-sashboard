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
  nationality?: string;
  birthDeath?: string;
  created?: string;
  viewStatus?: string;
  ncmaLink?: string;
  keyIdeas?: string;
  labelText?: string;
  imageUrl?: string;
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

type ActivitySelection = {
  artworkId: string;
  additionalPrompt: string;
};

type Tour = {
  id: string;
  name: string;
  description: string;
  duration: number;
  artworks: Artwork[];
  tourActivity?: TourActivity;
  activitySelections?: ActivitySelection[];
};

/* =========================================================
   LOCAL STORAGE
   ========================================================= */

const TOURS_STORAGE_KEY = "ncmaTours";

const DEFAULT_ACTIVITY_PROMPT =
  "Create an interactive activity specifically appropriate for this artwork.";

/* =========================================================
   PAGE
   ========================================================= */

export default function TourPage() {
  const params = useParams();
  const router = useRouter();

  const tourId = String(params?.tourId || "");

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingTour, setGeneratingTour] = useState(false);
  const [addingArtwork, setAddingArtwork] = useState(false);
  const [ncmaLink, setNcmaLink] = useState("");
  const [error, setError] = useState("");

  /* =======================================================
     TOUR CART / ACTIVITY POPUP STATE
     ======================================================= */

  const [showActivityPopup, setShowActivityPopup] =
    useState(false);

  const [activityArtworkIndex, setActivityArtworkIndex] =
    useState(0);

  const [activitySelections, setActivitySelections] =
    useState<ActivitySelection[]>([]);

  const [additionalPrompt, setAdditionalPrompt] =
    useState("");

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
        localStorage.getItem(TOURS_STORAGE_KEY);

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
        (item: Tour) => item.id === tourId
      );

      if (!found) {
        setError("Tour not found.");
        return;
      }

      const normalizedTour: Tour = {
        id: found.id,
        name: found.name || "NCMA Museum Tour",
        description: found.description || "",
        duration: found.duration || 50,
        artworks: Array.isArray(found.artworks)
          ? found.artworks
          : [],
        tourActivity: found.tourActivity,
        activitySelections: Array.isArray(
          found.activitySelections
        )
          ? found.activitySelections
          : [],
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
     ADD ARTWORK FROM NCMA LINK
     ======================================================= */

  async function addArtwork() {
    if (!tour) {
      return;
    }

    const link = ncmaLink.trim();

    if (!link) {
      alert(
        "Please enter an NCMA artwork link."
      );
      return;
    }

    let url: URL;

    try {
      url = new URL(link);
    } catch {
      alert(
        "Please enter a valid NCMA artwork link."
      );
      return;
    }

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

    const duplicate =
      tour.artworks.some(
        (artwork) =>
          artwork.ncmaLink === link
      );

    if (duplicate) {
      alert(
        "This NCMA artwork has already been added to this tour."
      );
      return;
    }

    setAddingArtwork(true);

    try {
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
          result.error ||
            "Could not read this NCMA artwork. Please try again."
        );
        return;
      }

      const artwork: Artwork = {
        id: `artwork-${Date.now()}`,
        title: result.ncma.title || "",
        artist: result.ncma.artist || "",
        ncmaLink: link,
        labelText:
          result.ncma.labelText || "",
        keyIdeas:
          result.ncma.keyIdeas || "",
        imageUrl:
          result.ncma.imageUrl || "",
        nationality:
          result.ncma.nationality || "",
        birthDeath:
          result.ncma.birthDeath || "",
        created:
          result.ncma.created || "",
        viewStatus:
          result.ncma.viewStatus || "",
      };

      const updatedTour: Tour = {
        ...tour,

        artworks: [
          ...tour.artworks,
          artwork,
        ],

        /*
         * Adding an artwork changes the tour.
         * Any previously generated activity is no longer
         * guaranteed to match the current artwork list.
         */
        tourActivity: undefined,

        activitySelections:
          tour.activitySelections || [],
      };

      saveTour(updatedTour);

      setNcmaLink("");
    } catch (err) {
      console.error(
        "NCMA artwork error:",
        err
      );

      alert(
        "Could not read this NCMA artwork. Please try again."
      );
    } finally {
      setAddingArtwork(false);
    }
  }

  /* =======================================================
     REMOVE ARTWORK FROM TOUR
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

      activitySelections:
        (tour.activitySelections || [])
          .filter(
            (selection) =>
              selection.artworkId !==
              artworkId
          ),
    };

    saveTour(updatedTour);
  }

  /* =======================================================
     MOVE ARTWORK UP
     ======================================================= */

  function moveArtworkUp(
    artworkId: string
  ) {
    if (!tour) {
      return;
    }

    const index =
      tour.artworks.findIndex(
        (artwork) =>
          artwork.id === artworkId
      );

    if (index <= 0) {
      return;
    }

    const artworks = [
      ...tour.artworks,
    ];

    [
      artworks[index - 1],
      artworks[index],
    ] = [
      artworks[index],
      artworks[index - 1],
    ];

    saveTour({
      ...tour,
      artworks,
      tourActivity: undefined,
    });
  }

  /* =======================================================
     MOVE ARTWORK DOWN
     ======================================================= */

  function moveArtworkDown(
    artworkId: string
  ) {
    if (!tour) {
      return;
    }

    const index =
      tour.artworks.findIndex(
        (artwork) =>
          artwork.id === artworkId
      );

    if (
      index === -1 ||
      index >=
        tour.artworks.length - 1
    ) {
      return;
    }

    const artworks = [
      ...tour.artworks,
    ];

    [
      artworks[index],
      artworks[index + 1],
    ] = [
      artworks[index + 1],
      artworks[index],
    ];

    saveTour({
      ...tour,
      artworks,
      tourActivity: undefined,
    });
  }

  /* =======================================================
     GET ARTWORKS USED BY ACTIVITY POPUP

     All artworks except "Not on view" are available
     for the Tour Cart.

     IMPORTANT:
     This returns ALL eligible artworks, not only
     artworks already in the cart.
     ======================================================= */

  function getActivityArtworks() {
    if (!tour) {
      return [];
    }

    return tour.artworks.filter(
      (artwork) =>
        artwork.viewStatus
          ?.trim()
          .toLowerCase() !==
        "not on view"
    );
  }

  /* =======================================================
     OPEN TOUR CART EDITOR
     ======================================================= */

  function openActivityPopup() {
    if (!tour) {
      return;
    }

    const activityArtworks =
      getActivityArtworks();

    if (activityArtworks.length === 0) {
      alert(
        "Please add at least one artwork that is on view."
      );
      return;
    }

    const existingSelections =
      tour.activitySelections || [];

    setActivitySelections(
      existingSelections
    );

    setActivityArtworkIndex(0);

    const firstArtwork =
      activityArtworks[0];

    const firstSelection =
      existingSelections.find(
        (selection) =>
          selection.artworkId ===
          firstArtwork?.id
      );

    setAdditionalPrompt(
      firstSelection?.additionalPrompt ||
        ""
    );

    setShowActivityPopup(true);
  }

  /* =======================================================
     CURRENT POPUP ARTWORK
     ======================================================= */

  const activityArtworks =
    getActivityArtworks();

  const currentActivityArtwork =
    activityArtworks[
      activityArtworkIndex
    ];

  /* =======================================================
     CHECK IF CURRENT ARTWORK IS IN CART
     ======================================================= */

  function isInActivityCart(
    artworkId: string
  ) {
    return activitySelections.some(
      (selection) =>
        selection.artworkId ===
        artworkId
    );
  }

  /* =======================================================
     SAVE CURRENT ARTWORK SELECTION

     Existing selection:
       Update its prompt.

     New selection:
       Add it to the cart.
     ======================================================= */

  function addCurrentArtworkToCart() {
    if (!currentActivityArtwork) {
      return;
    }

    const existing =
      activitySelections.find(
        (selection) =>
          selection.artworkId ===
          currentActivityArtwork.id
      );

    let updatedSelections:
      ActivitySelection[];

    if (existing) {
      updatedSelections =
        activitySelections.map(
          (selection) =>
            selection.artworkId ===
            currentActivityArtwork.id
              ? {
                  ...selection,
                  additionalPrompt:
                    additionalPrompt.trim(),
                }
              : selection
        );
    } else {
      updatedSelections = [
        ...activitySelections,
        {
          artworkId:
            currentActivityArtwork.id,
          additionalPrompt:
            additionalPrompt.trim(),
        },
      ];
    }

    setActivitySelections(
      updatedSelections
    );

    goToNextActivityArtwork(
      updatedSelections
    );
  }

  /* =======================================================
     REMOVE CURRENT ARTWORK FROM CART
     ======================================================= */

  function removeCurrentArtworkFromCart() {
    if (!currentActivityArtwork) {
      return;
    }

    const updatedSelections =
      activitySelections.filter(
        (selection) =>
          selection.artworkId !==
          currentActivityArtwork.id
      );

    setActivitySelections(
      updatedSelections
    );

    goToNextActivityArtwork(
      updatedSelections
    );
  }

  /* =======================================================
     SKIP CURRENT ARTWORK

     IMPORTANT:
     Skip does NOT change the cart.

     If this artwork was already in the cart,
     it remains in the cart.
     ======================================================= */

  function skipCurrentArtwork() {
    goToNextActivityArtwork(
      activitySelections
    );
  }

  /* =======================================================
     PREVIOUS ARTWORK
     ======================================================= */

  function goToPreviousActivityArtwork() {
    if (activityArtworkIndex <= 0) {
      return;
    }

    const previousIndex =
      activityArtworkIndex - 1;

    setActivityArtworkIndex(
      previousIndex
    );

    const previousArtwork =
      activityArtworks[
        previousIndex
      ];

    const previousSelection =
      activitySelections.find(
        (selection) =>
          selection.artworkId ===
          previousArtwork?.id
      );

    setAdditionalPrompt(
      previousSelection?.additionalPrompt ||
        ""
    );
  }

  /* =======================================================
     NEXT ARTWORK

     There is no Next button.

     Skip/Add/Remove calls this automatically.
     ======================================================= */

  function goToNextActivityArtwork(
    selections: ActivitySelection[]
  ) {
    const nextIndex =
      activityArtworkIndex + 1;

    if (
      nextIndex >=
      activityArtworks.length
    ) {
      finishActivitySelection(
        selections
      );
      return;
    }

    setActivityArtworkIndex(
      nextIndex
    );

    const nextArtwork =
      activityArtworks[nextIndex];

    const nextSelection =
      selections.find(
        (selection) =>
          selection.artworkId ===
          nextArtwork?.id
      );

    setAdditionalPrompt(
      nextSelection?.additionalPrompt ||
        ""
    );
  }

  /* =======================================================
     FINISH EDITING TOUR CART

     IMPORTANT:
     DO NOT GENERATE TOUR ACTIVITY HERE.

     This only saves the cart and closes the editor.
     ======================================================= */

  function finishActivitySelection(
    selections: ActivitySelection[]
  ) {
    if (!tour) {
      return;
    }

    const updatedTour: Tour = {
      ...tour,

      activitySelections:
        selections,

      /*
       * The cart may have changed.
       * Therefore the old generated activity may no longer
       * match the current cart.
       */
      tourActivity: undefined,
    };

    saveTour(updatedTour);

    setShowActivityPopup(false);

    if (selections.length === 0) {
      alert(
        "No artworks are currently in the Tour Cart."
      );
    }
  }

  /* =======================================================
     GENERATE TOUR ACTIVITY

     This is the ONLY place where the final activity
     is generated.
     ======================================================= */

  async function generateTourActivity(
    selectionsOverride?: ActivitySelection[]
  ) {
    if (!tour) {
      return;
    }

    const selections =
      selectionsOverride ||
      tour.activitySelections ||
      [];

    if (selections.length === 0) {
      alert(
        "Please add at least one artwork to the Tour Cart."
      );
      return;
    }

    setGeneratingTour(true);

    try {
      const selectedArtworkIds =
        new Set(
          selections.map(
            (selection) =>
              selection.artworkId
          )
        );

      const storyArtworks =
        tour.artworks.filter(
          (artwork) =>
            selectedArtworkIds.has(
              artwork.id
            ) &&
            artwork.viewStatus
              ?.trim()
              .toLowerCase() !==
              "not on view"
        );

      const response =
        await fetch(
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
                  storyArtworks,

                activitySelections:
                  selections,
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

        activitySelections:
          selections,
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
              {error ||
                "Tour not found."}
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
              value={tour.description}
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
          <div className="mb-5">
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

          {/* =================================================
              ADD NCMA ARTWORK
              ================================================= */}

          <div className="mb-6 rounded-lg border bg-gray-50 p-4">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              NCMA Artwork Link
            </label>

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="url"
                value={ncmaLink}
                onChange={(event) =>
                  setNcmaLink(
                    event.target.value
                  )
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !addingArtwork
                  ) {
                    event.preventDefault();
                    addArtwork();
                  }
                }}
                placeholder="Paste an NCMA artwork webpage link"
                className="flex-1 rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                disabled={addingArtwork}
              />

              <button
                type="button"
                onClick={addArtwork}
                disabled={
                  addingArtwork ||
                  !ncmaLink.trim()
                }
                className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {addingArtwork
                  ? "Reading NCMA..."
                  : "+ Add Artwork"}
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Paste the NCMA artwork webpage
              link. The title and artist will
              be read automatically from the
              NCMA page.
            </p>
          </div>

          {/* =================================================
              ARTWORK LIST
              ================================================= */}

          {tour.artworks.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="text-gray-500">
                No artworks have been added
                yet.
              </p>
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

                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        {artwork.imageUrl ? (
                          <img
                            src={
                              artwork.imageUrl
                            }
                            alt={
                              artwork.title ||
                              "Artwork"
                            }
                            className="h-20 w-20 shrink-0 rounded-md border object-cover"
                          />
                        ) : (
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border bg-gray-100 text-xs text-gray-400">
                            No image
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {artwork.title ||
                              "Untitled artwork"}

                            {artwork.created && (
                              <>
                                {" ("}
                                {
                                  artwork.created
                                }
                                {")"}
                              </>
                            )}

                            {" — "}

                            {artwork.artist ? (
                              <>
                                {
                                  artwork.artist
                                }

                                {artwork.nationality && (
                                  <>
                                    {", "}
                                    {artwork.nationality.replace(
                                      /^Artist\s*/i,
                                      ""
                                    )}
                                  </>
                                )}

                                {artwork.birthDeath && (
                                  <>
                                    {", "}
                                    {
                                      artwork.birthDeath
                                    }
                                  </>
                                )}
                              </>
                            ) : (
                              "Unknown artist"
                            )}

                            {artwork.viewStatus && (
                              <span className="ml-2">
                                {
                                  artwork.viewStatus
                                }
                              </span>
                            )}
                          </h3>

                          <div className="mt-1 flex items-center gap-4">
                            {artwork.ncmaLink && (
                              <a
                                href={
                                  artwork.ncmaLink
                                }
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm text-blue-600 hover:underline"
                              >
                                {artwork.ncmaLink.includes(
                                  "collection.ncartmuseum.org"
                                )
                                  ? "NCMA Collection ↗"
                                  : "NCMA Learn ↗"}
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                moveArtworkUp(
                                  artwork.id
                                )
                              }
                              disabled={
                                index === 0
                              }
                              className="rounded border px-2 py-1 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              ↑ Move Up
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                moveArtworkDown(
                                  artwork.id
                                )
                              }
                              disabled={
                                index ===
                                tour.artworks
                                  .length -
                                  1
                              }
                              className="rounded border px-2 py-1 text-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              ↓ Move Down
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                removeArtwork(
                                  artwork.id
                                )
                              }
                              className="text-sm text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>

        {/* =================================================
            TOUR ACTIVITY / TOUR CART
            ================================================= */}

        <section className="mb-8 rounded-xl border bg-gray-50 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Tour Activity
              </h2>

              <p className="mt-1 text-sm text-gray-600">
                Choose which artworks should
                receive an interactive activity.
              </p>

              {tour.activitySelections &&
                tour.activitySelections.length >
                  0 && (
                  <p className="mt-2 text-sm font-medium text-gray-700">
                    {
                      tour.activitySelections
                        .length
                    }{" "}
                    artwork
                    {tour.activitySelections
                      .length === 1
                      ? ""
                      : "s"}{" "}
                    in Tour Cart
                  </p>
                )}
            </div>

            <div className="flex gap-3">
              {/* ONLY ONE EDIT TOUR CART BUTTON */}

              <button
                type="button"
                onClick={
                  openActivityPopup
                }
                disabled={
                  generatingTour ||
                  tour.artworks.length === 0
                }
                className="rounded-lg border bg-white px-5 py-3 font-medium text-gray-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Edit Tour Cart
              </button>

              {/* GENERATE IS SEPARATE FROM EDITING */}

              {tour.activitySelections &&
                tour.activitySelections.length >
                  0 && (
                  <button
                    type="button"
                    onClick={() =>
                      generateTourActivity(
                        tour.activitySelections ||
                          []
                      )
                    }
                    disabled={
                      generatingTour
                    }
                    className="rounded-lg bg-gray-900 px-5 py-3 font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generatingTour
                      ? "Generating..."
                      : "Generate Tour Activity"}
                  </button>
                )}
            </div>
          </div>
        </section>

        {/* =================================================
            TOUR CART
            ALWAYS VISIBLE WHEN THERE ARE SELECTIONS
            ================================================= */}

        {tour.activitySelections &&
          tour.activitySelections.length >
            0 && (
            <section className="mb-8 rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 text-lg font-bold">
                Tour Cart
              </h3>

              <p className="mb-4 text-sm text-gray-600">
                Review your selected artworks
                and additional prompts before
                generating the final tour activity.
              </p>

              <div className="space-y-4">
                {tour.activitySelections.map(
                  (
                    selection,
                    index
                  ) => {
                    const artwork =
                      tour.artworks.find(
                        (item) =>
                          item.id ===
                          selection.artworkId
                      );

                    if (!artwork) {
                      return null;
                    }

                    return (
                      <div
                        key={
                          selection.artworkId
                        }
                        className="rounded-lg border p-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="font-semibold">
                              {index + 1}.{" "}
                              {artwork.title ||
                                "Untitled artwork"}

                              {artwork.artist && (
                                <>
                                  {" — "}
                                  {
                                    artwork.artist
                                  }
                                </>
                              )}
                            </div>

                            <div className="mt-2">
                              <div className="text-sm font-medium text-gray-600">
                                Default prompt
                              </div>

                              <p className="mt-1 text-sm text-gray-700">
                                {
                                  DEFAULT_ACTIVITY_PROMPT
                                }
                              </p>
                            </div>

                            {selection.additionalPrompt && (
                              <div className="mt-3">
                                <div className="text-sm font-medium text-gray-600">
                                  Additional prompt
                                </div>

                                <p className="mt-1 text-sm text-gray-700">
                                  {
                                    selection.additionalPrompt
                                  }
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              <div className="mt-5 border-t pt-5">
                <button
                  type="button"
                  onClick={
                    openActivityPopup
                  }
                  disabled={
                    generatingTour
                  }
                  className="rounded-lg border bg-white px-5 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Edit Tour Cart
                </button>
              </div>
            </section>
          )}

        {/* =================================================
            GENERATED TOUR ACTIVITY
            ================================================= */}

        {tour.tourActivity && (
          <section className="mb-8">
            <p className="mb-4 text-sm text-gray-500">
              The tour activity was created
              from the artworks in your Tour
              Cart.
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
                  {
                    tour.tourActivity.goal
                  }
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
                    (
                      step,
                      index
                    ) => (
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

                <div className="mb-6">
                  <p className="mb-2 leading-7 text-gray-800">
                    The selected artworks
                    are:
                  </p>

                  <ol className="list-decimal space-y-1 pl-6">
                    {tour.artworks
                      .filter(
                        (artwork) =>
                          tour.activitySelections?.some(
                            (selection) =>
                              selection.artworkId ===
                              artwork.id
                          )
                      )
                      .map(
                        (artwork) => (
                          <li
                            key={
                              artwork.id
                            }
                            className="leading-7 text-gray-700"
                          >
                            {artwork.title ||
                              "Untitled artwork"}

                            {artwork.artist && (
                              <>
                                {" — "}
                                {
                                  artwork.artist
                                }
                              </>
                            )}
                          </li>
                        )
                      )}
                  </ol>
                </div>

                <div className="space-y-3">
                  {tour.tourActivity.artworkConnections
                    .filter(
                      (item) => {
                        const text =
                          item
                            .replace(
                              /^\s*[-•*]\s*/,
                              ""
                            )
                            .trim();

                        if (
                          text
                            .toLowerCase()
                            .replace(
                              /:$/,
                              ""
                            )
                            .trim() ===
                          "the selected artworks are"
                        ) {
                          return false;
                        }

                        if (
                          /^\d+\.\s+/.test(
                            text
                          ) ||
                          /^[-•*]\s+\d+\.\s+/.test(
                            item.trim()
                          )
                        ) {
                          return false;
                        }

                        const isArtworkName =
                          tour.artworks.some(
                            (artwork) => {
                              const artworkText =
                                `${artwork.title || "Unknown artwork"}${
                                  artwork.artist
                                    ? ` — ${artwork.artist}`
                                    : ""
                                }`.trim();

                              return (
                                text ===
                                artworkText
                              );
                            }
                          );

                        if (
                          isArtworkName
                        ) {
                          return false;
                        }

                        return true;
                      }
                    )
                    .map(
                      (
                        item,
                        index
                      ) => {
                        const text =
                          item
                            .replace(
                              /^\s*[-•*]\s*/,
                              ""
                            )
                            .trim();

                        if (
                          index === 0
                        ) {
                          return (
                            <p
                              key={
                                index
                              }
                              className="leading-7 text-gray-700"
                            >
                              {text}
                            </p>
                          );
                        }

                        return (
                          <ul
                            key={
                              index
                            }
                            className="list-disc pl-6"
                          >
                            <li className="leading-7 text-gray-700">
                              {text}
                            </li>
                          </ul>
                        );
                      }
                    )}
                </div>
              </section>

              {/* Individual Artwork Activities */}

              <section className="mb-8">
                <h3 className="mb-5 text-xl font-bold">
                  Artwork Activities
                </h3>

                <div className="space-y-6">
                  {tour.tourActivity.artworks
                    .filter(
                      (activity) =>
                        tour.activitySelections?.some(
                          (selection) =>
                            selection.artworkId ===
                            activity.artworkId
                        )
                    )
                    .map(
                      (
                        artwork,
                        index
                      ) => (
                        <div
                          key={
                            artwork.artworkId
                          }
                          className="rounded-xl border bg-white p-6"
                        >
                          <h4 className="text-xl font-bold">
                            {index + 1}.{" "}
                            {artwork.title}

                            {artwork.artist && (
                              <span className="font-normal text-gray-600">
                                {" — "}
                                {
                                  artwork.artist
                                }
                              </span>
                            )}
                          </h4>

                          {/* Introduction */}

                          <div className="mb-5">
                            <h5 className="mb-2 font-semibold">
                              Introduction
                            </h5>

                            <div className="pl-4">
                              <p className="leading-7 text-gray-700">
                                {
                                  artwork.introduction
                                }
                              </p>
                            </div>
                          </div>

                          {/* Additional Prompt */}

                          {(() => {
                            const selection =
                              tour.activitySelections?.find(
                                (item) =>
                                  item.artworkId ===
                                  artwork.artworkId
                              );

                            return selection?.additionalPrompt ? (
                              <div className="mb-5">
                                <h5 className="mb-2 font-semibold">
                                  Additional Prompt
                                </h5>

                                <div className="pl-4">
                                  <p className="leading-7 text-gray-700">
                                    {
                                      selection.additionalPrompt
                                    }
                                  </p>
                                </div>
                              </div>
                            ) : null;
                          })()}

                          {/* Questions */}

                          <div className="mb-5">
                            <h5 className="mb-2 font-semibold">
                              Discussion Questions
                            </h5>

                            <div className="pl-4">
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
                                      {
                                        question
                                      }
                                    </li>
                                  )
                                )}
                              </ol>
                            </div>
                          </div>

                          {/* Visitor Activity */}

                          <div className="mb-5">
                            <h5 className="mb-2 font-semibold">
                              Visitor Activity
                            </h5>

                            <div className="pl-4">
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
                                      {
                                        activity
                                      }
                                    </li>
                                  )
                                )}
                              </ol>
                            </div>
                          </div>

                          {/* Takeaway */}

                          <div>
                            <h5 className="mb-2 font-semibold">
                              Final Takeaway
                            </h5>

                            <div className="pl-4">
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
                                      {
                                        takeaway
                                      }
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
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

      {/* =====================================================
          EDIT TOUR CART POPUP
          ===================================================== */}

      {showActivityPopup &&
        currentActivityArtwork && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

              {/* Popup Header */}

              <div className="flex items-center justify-between border-b px-6 py-4">
                <h2 className="text-xl font-bold text-gray-900">
                  Edit Tour Cart
                </h2>

                <button
                  type="button"
                  onClick={() =>
                    setShowActivityPopup(
                      false
                    )
                  }
                  className="text-2xl text-gray-400 hover:text-gray-900"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              {/* Popup Content */}

              <div className="px-6 py-6">

                {/* Artwork Number */}

                <div className="mb-5 text-center">
                  <div className="text-sm font-medium text-gray-500">
                    Artwork{" "}
                    {activityArtworkIndex +
                      1}{" "}
                    of{" "}
                    {
                      activityArtworks.length
                    }
                  </div>
                </div>

                {/* Artwork Image */}

                <div className="mb-5 flex justify-center">
                  {currentActivityArtwork.imageUrl ? (
                    <img
                      src={
                        currentActivityArtwork.imageUrl
                      }
                      alt={
                        currentActivityArtwork.title ||
                        "Artwork"
                      }
                      className="max-h-72 max-w-full rounded-lg border object-contain"
                    />
                  ) : (
                    <div className="flex h-64 w-full items-center justify-center rounded-lg border bg-gray-100 text-gray-400">
                      No image
                    </div>
                  )}
                </div>

                {/* Artwork Information */}

                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    {
                      currentActivityArtwork.title
                    }
                  </h3>

                  {currentActivityArtwork.artist && (
                    <p className="mt-1 text-lg text-gray-600">
                      {
                        currentActivityArtwork.artist
                      }
                    </p>
                  )}
                </div>

                {/* Already in Cart */}

                {isInActivityCart(
                  currentActivityArtwork.id
                ) && (
                  <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                    ✓ This artwork is already
                    in your Tour Cart.
                  </div>
                )}

                {/* Default Prompt */}

                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Default prompt
                  </label>

                  <div className="rounded-lg border bg-gray-50 p-4 text-sm leading-6 text-gray-700">
                    {
                      DEFAULT_ACTIVITY_PROMPT
                    }
                  </div>
                </div>

                {/* Optional Additional Prompt */}

                <div className="mb-6">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Optional additional
                    prompt
                  </label>

                  <textarea
                    value={
                      additionalPrompt
                    }
                    onChange={(event) =>
                      setAdditionalPrompt(
                        event.target.value
                      )
                    }
                    rows={4}
                    placeholder="Add any special instruction for this artwork..."
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                  />
                </div>

                {/* Buttons */}

                <div className="flex items-center justify-between gap-3 border-t pt-5">

                  {/* Previous */}

                  <button
                    type="button"
                    onClick={
                      goToPreviousActivityArtwork
                    }
                    disabled={
                      activityArtworkIndex ===
                      0
                    }
                    className="rounded-lg border px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ← Previous
                  </button>

                  <div className="flex gap-3">

                    {/* Remove */}

                    {isInActivityCart(
                      currentActivityArtwork.id
                    ) && (
                      <button
                        type="button"
                        onClick={
                          removeCurrentArtworkFromCart
                        }
                        className="rounded-lg border border-red-200 px-5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        Remove from Tour Cart
                      </button>
                    )}

                    {/* Skip */}

                    <button
                      type="button"
                      onClick={
                        skipCurrentArtwork
                      }
                      className="rounded-lg border px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Skip
                    </button>

                    {/* Add / Update */}

                    <button
                      type="button"
                      onClick={
                        addCurrentArtworkToCart
                      }
                      className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
                    >
                      {isInActivityCart(
                        currentActivityArtwork.id
                      )
                        ? "Update & Continue"
                        : "Add to Tour Cart"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
    </main>
  );
}