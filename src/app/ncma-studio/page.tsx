"use client";

import { useEffect, useState } from "react";
import TourList from "@/components/ncmaStudio/TourList";
import toursData from "@/data/ncma-tours/tours.json";

type Artwork = {
  id: string;
  title?: string;
  artist?: string;
  ncmaLink?: string;
  labelText?: string;
  keyIdeas?: string;
};

type Tour = {
  id: string;
  name: string;
  description: string;
  duration: number;
  artworks: Artwork[];
};

export default function NCMAStudioPage() {
  const [tours, setTours] = useState<Tour[]>([]);

  const [showNewTour, setShowNewTour] =
    useState(false);

  const [newTourName, setNewTourName] =
    useState("");

  const [newTourDescription, setNewTourDescription] =
    useState("");

  useEffect(() => {
    const saved =
      localStorage.getItem("ncmaTours");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setTours(parsed);
          return;
        }
      } catch {
        // Use default tours below.
      }
    }

    const defaults: Tour[] =
      toursData.map((tour) => ({
        ...tour,
        artworks: [],
      }));

    setTours(defaults);

    localStorage.setItem(
      "ncmaTours",
      JSON.stringify(defaults)
    );
  }, []);

  function createTour() {
    const name =
      newTourName.trim();

    if (!name) {
      alert(
        "Please enter a tour name."
      );
      return;
    }

    const id =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Date.now();

    const newTour: Tour = {
      id,
      name,
      description:
        newTourDescription.trim() ||
        "NCMA museum tour",
      duration: 50,
      artworks: [],
    };

    const updated = [
      ...tours,
      newTour,
    ];

    setTours(updated);

    localStorage.setItem(
      "ncmaTours",
      JSON.stringify(updated)
    );

    setNewTourName("");
    setNewTourDescription("");
    setShowNewTour(false);
  }

  function renameTour(tour: Tour) {
    const newName = window.prompt(
      "Enter a new tour name:",
      tour.name
    );

    if (!newName) {
      return;
    }

    const name = newName.trim();

    if (!name) {
      return;
    }

    const updatedTour: Tour = {
      ...tour,
      name,
    };

    const updated = tours.map(
      (item) =>
        item.id === tour.id
          ? updatedTour
          : item
    );

    setTours(updated);

    localStorage.setItem(
      "ncmaTours",
      JSON.stringify(updated)
    );
}

  function deleteTour(tour: Tour) {
    const confirmed =
      window.confirm(
        `Delete "${tour.name}"?\n\nThis will remove the tour and all of its artworks.`
      );

    if (!confirmed) {
      return;
    }

    const updated = tours.filter(
      (item) => item.id !== tour.id
    );

    setTours(updated);

    localStorage.setItem(
      "ncmaTours",
      JSON.stringify(updated)
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-bold">
          NCMA Studio
        </h1>

        <p className="mt-2 text-gray-600">
          Create and manage your museum tours.
        </p>

        <section className="mt-8">

          <div className="flex items-center justify-between">

            <h2 className="text-2xl font-bold">
              My Tours
            </h2>

            <button
              type="button"
              onClick={() =>
                setShowNewTour(!showNewTour)
              }
              className="
                px-5
                py-2
                bg-green-600
                text-white
                rounded-lg
                hover:bg-green-700
              "
            >
              {showNewTour
                ? "Cancel"
                : "+ New Tour"}
            </button>

          </div>

          {showNewTour && (
            <section className="
              bg-white
              rounded-xl
              shadow
              p-6
              mt-6
            ">

              <h3 className="text-xl font-bold">
                Create New Tour
              </h3>

              <label className="
                block
                mt-4
                font-medium
              ">
                Tour Name
              </label>

              <input
                type="text"
                value={newTourName}
                onChange={(e) =>
                  setNewTourName(
                    e.target.value
                  )
                }
                placeholder="For example: Love"
                className="
                  w-full
                  mt-2
                  border
                  rounded-lg
                  p-3
                "
              />

              <label className="
                block
                mt-4
                font-medium
              ">
                Description
              </label>

              <input
                type="text"
                value={newTourDescription}
                onChange={(e) =>
                  setNewTourDescription(
                    e.target.value
                  )
                }
                placeholder="For example: Artworks about love and relationships"
                className="
                  w-full
                  mt-2
                  border
                  rounded-lg
                  p-3
                "
              />

              <button
                type="button"
                onClick={createTour}
                className="
                  mt-5
                  px-6
                  py-3
                  bg-blue-600
                  text-white
                  rounded-lg
                  hover:bg-blue-700
                "
              >
                Create Tour
              </button>

            </section>
          )}

          <TourList
            tours={tours}
            onRename={renameTour}
            onDelete={deleteTour}
          />

        </section>

      </div>

    </main>
  );
}