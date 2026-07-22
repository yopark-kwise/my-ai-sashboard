"use client";

type StoryEditorProps = {
  title: string;
  story: string;
  setTitle: (value: string) => void;
  setStory: (value: string) => void;
};

export default function StoryEditor({
  title,
  story,
  setTitle,
  setStory,
}: StoryEditorProps) {
  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">
      <h2 className="text-xl font-bold">
        4. Story
      </h2>

      <textarea
        className="mt-2 w-full h-48 border rounded-lg p-4"
        value={story}
        onChange={(e) => setStory(e.target.value)}
      />
    </div>
  );
}

