"use client";

import TourCard from "./TourCard";

type Artwork = {
  id: string;
  title?: string;
  artist?: string;
  ncmaLink?: string;
  description?: string;
};

type Tour = {
  id: string;
  name: string;
  description: string;
  duration: number;
  artworks: Artwork[];
};

export default function TourList({
  tours,
  onRename,
  onDelete,
}: {
  tours: Tour[];
  onRename: (tour: Tour) => void;
  onDelete: (tour: Tour) => void;
}) {
  if (tours.length === 0) {
    return (
      <div className="mt-6 rounded-xl bg-white p-8 text-center shadow">
        <p className="text-gray-500">
          No tours yet. Create your first tour.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6">
      {tours.map((tour) => (
        <TourCard
          key={tour.id}
          tour={tour}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}