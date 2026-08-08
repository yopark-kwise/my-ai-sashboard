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

      <label
        htmlFor="story-title"
        className="block mt-4 text-sm font-medium text-gray-700"
      >
        Story Title
      </label>

      <input
        id="story-title"
        className="mt-2 w-full border rounded-lg p-3"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter your story title"
      />

      <textarea
        className="mt-2 w-full h-48 border rounded-lg p-4"
        value={story}
        onChange={(e) => setStory(e.target.value)}
        placeholder="Write or edit your story narrative"
      />
    </div>
  );
}

