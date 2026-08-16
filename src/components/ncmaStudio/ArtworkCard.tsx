import type { NCMAArtwork } from "./types";

export default function ArtworkCard({
  artwork,
  index,
  total,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  artwork: NCMAArtwork;
  index: number;
  total: number;
  onRemove?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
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

            {artwork.created && (
              <>
                {" ("}
                {artwork.created}
                {")"}
              </>
            )}
          </p>

          {artwork.artist && (
            <p className="mt-1 text-sm text-gray-600">
              {artwork.artist}

              {artwork.nationality && (
                <>
                  {", "}
                  {artwork.nationality}
                </>
              )}

              {artwork.birthDeath && (
                <>
                  {", "}
                  {artwork.birthDeath}
                </>
              )}
            </p>
          )}

          <div className="mt-1 flex items-center gap-4">

            {artwork.ncmaLink && (
              <a
                href={artwork.ncmaLink}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-blue-600 hover:underline"
              >
                {artwork.ncmaLink.includes("collection.ncartmuseum.org")
                  ? "NCMA Collection ↗"
                  : "NCMA Learn ↗"}
              </a>
            )}

            {onRemove && (
              <button
                type="button"
                onClick={() =>
                  onRemove(artwork.id)
                }
                className="
                  text-sm
                  text-red-600
                  hover:underline
                "
              >
                Remove
              </button>
            )}

          </div>

        </div>

      </div>

      <div className="flex flex-col gap-1 shrink-0">

        <button
          type="button"
          disabled={index === 0}
          onClick={() =>
            onMoveUp?.(artwork.id)
          }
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
          disabled={index === total - 1}
          onClick={() =>
            onMoveDown?.(artwork.id)
          }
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

    </div>
  );
}