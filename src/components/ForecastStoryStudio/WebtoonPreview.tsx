"use client";

import { Panel } from "@/lib/webtoon/types";

type WebtoonPreviewProps = {
  title: string;
  panels: Panel[];
};

export default function WebtoonPreview({
  title,
  panels,
}: WebtoonPreviewProps) {
  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">

      <h2 className="text-xl font-bold">
        7. Preview
      </h2>

      <div className="mt-6 max-w-xl mx-auto">

        <h1 className="text-3xl font-bold text-center mb-8">
          {title}
        </h1>

        <div className="space-y-6">

          {panels.map((panel, index) => (

            <div
              key={panel.id}
              className="border rounded-xl overflow-hidden"
            >

              <div className="bg-gray-200 min-h-72 flex items-center justify-center">
                <span className="text-gray-500">
                  Panel {index + 1} Image
                </span>
              </div>

              <div className="p-5">

                {panel.speechBubbles.map(
                  (bubble) => (

                    <div
                      key={bubble.id}
                      className="border-2 border-black rounded-full px-4 py-3 mb-3 text-center"
                    >
                      {bubble.text}
                    </div>

                  )
                )}

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}