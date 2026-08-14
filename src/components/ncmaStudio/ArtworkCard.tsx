import type { NCMAArtwork } from "./types";

export default function ArtworkCard({
  artwork,
  index,
  onRemove,
}: {
  artwork: NCMAArtwork;
  index: number;
  onRemove?: (id: string) => void;
}) {
  return (
    <div className="border rounded-lg p-4 flex items-center justify-between gap-4">

      <div className="flex items-center gap-4 flex-1 min-w-0">

        {artwork.imageUrl && (
          <img
            src={artwork.imageUrl}
            alt={
              artwork.title ||
              "NCMA artwork"
            }
            className="
              w-20
              h-20
              object-cover
              rounded-lg
              border
            "
          />
        )}

        <div className="flex-1 min-w-0">

          <p className="font-bold">
            {index + 1}.{" "}
            {artwork.title ||
              "NCMA Artwork"}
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

      {onRemove && (
        <button
          type="button"
          onClick={() =>
            onRemove(artwork.id)
          }
          className="
            text-red-600
            hover:underline
          "
        >
          Remove
        </button>
      )}

    </div>
  );
}