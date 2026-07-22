"use client";

import { Character } from "@/lib/webtoon/types";

type CharacterCardProps = {
  character: Character;
  onChange: (
    id: string,
    field: keyof Character,
    value: string
  ) => void;
};

export default function CharacterCard({
  character,
  onChange,
}: CharacterCardProps) {
  return (
    <div className="border rounded-lg p-5">
      <input
        className="w-full border rounded-lg p-2 font-bold"
        value={character.name}
        onChange={(e) =>
          onChange(
            character.id,
            "name",
            e.target.value
          )
        }
      />

      <input
        className="mt-3 w-full border rounded-lg p-2"
        value={character.age}
        onChange={(e) =>
          onChange(
            character.id,
            "age",
            e.target.value
          )
        }
        placeholder="Age"
      />

      <textarea
        className="mt-3 w-full border rounded-lg p-2"
        value={character.appearance}
        onChange={(e) =>
          onChange(
            character.id,
            "appearance",
            e.target.value
          )
        }
        placeholder="Appearance"
      />

      <textarea
        className="mt-3 w-full border rounded-lg p-2"
        value={character.personality}
        onChange={(e) =>
          onChange(
            character.id,
            "personality",
            e.target.value
          )
        }
        placeholder="Personality"
      />
    </div>
  );
}