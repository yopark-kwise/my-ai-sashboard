"use client";

import { useRouter } from "next/navigation";

type Artwork = {
  id: string;
  title?: string;
  artist?: string;
  ncmaLink?: string;
};

type Tour = {
  id: string;
  name: string;
  description: string;
  duration: number;
  artworks: Artwork[];
};

export default function TourCard({
  tour,
  onRename,
  onDelete,
}: {
  tour: Tour;
  onRename: (tour: Tour) => void;
  onDelete: (tour: Tour) => void;
}) {
  const router = useRouter();

  function openTour() {
    router.push(`/ncma-studio/${tour.id}`);
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow">

      <h2 className="text-xl font-bold">
        {tour.name}
      </h2>

      <p className="mt-2 text-gray-600">
        {tour.description}
      </p>

      <p className="mt-2 text-sm text-gray-500">
        {tour.artworks.length}{" "}
        {tour.artworks.length === 1
          ? "artwork"
          : "artworks"}{" "}
        · {tour.duration} minutes
      </p>

      <div className="mt-4 flex gap-3">

        <button
          type="button"
          onClick={openTour}
          className="
            rounded-lg
            bg-blue-600
            px-5
            py-2
            text-white
            hover:bg-blue-700
          "
        >
          Open
        </button>

        <button
          type="button"
          onClick={() => onRename(tour)}
          className="
            rounded-lg
            bg-gray-200
            px-5
            py-2
            text-gray-800
            hover:bg-gray-300
          "
        >
          Rename
        </button>

        <button
          type="button"
          onClick={() => onDelete(tour)}
          className="
            rounded-lg
            bg-red-600
            px-5
            py-2
            text-white
            hover:bg-red-700
          "
        >
          Delete
        </button>

      </div>

    </div>
  );
}