"use client";

type StoryIdeaProps = {
  storyIdea: string;
  setStoryIdea: (value: string) => void;
  onCreateStory: () => void;
};

export default function StoryIdea({
  storyIdea,
  setStoryIdea,
  onCreateStory,
}: StoryIdeaProps) {
  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">

      <h2 className="text-xl font-bold">
        1. Story Idea
      </h2>

      <p className="text-gray-600 mt-2">
        Describe the story you want to create
        or let your forecast inspire the story.
      </p>

      <textarea
        value={storyIdea}
        onChange={(event) =>
          setStoryIdea(event.target.value)
        }
        placeholder="Describe your story idea, data insight, or forecast you want to turn into a visual story..."
        className="w-full min-h-[120px] border rounded-lg p-4 mt-4 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <button
        onClick={onCreateStory}
        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
      >
        Upload Data
      </button>

    </div>
  );
}