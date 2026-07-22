"use client";

import { Panel } from "@/lib/webtoon/types";
import SpeechBubble from "./SpeechBubble";

type PanelEditorProps = {
  panels: Panel[];
  setPanels: (panels: Panel[]) => void;
};

export default function PanelEditor({
  panels,
  setPanels,
}: PanelEditorProps) {

  function updatePanel(
    id: string,
    field: keyof Panel,
    value: string
  ) {
    setPanels(
      panels.map((panel) =>
        panel.id === id
          ? {
              ...panel,
              [field]: value,
            }
          : panel
      )
    );
  }

  function updateBubble(
    panelId: string,
    bubbleId: string,
    value: string
  ) {
    setPanels(
      panels.map((panel) =>
        panel.id === panelId
          ? {
              ...panel,
              speechBubbles:
                panel.speechBubbles.map(
                  (bubble) =>
                    bubble.id === bubbleId
                      ? {
                          ...bubble,
                          text: value,
                        }
                      : bubble
                ),
            }
          : panel
      )
    );
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">

      <h2 className="text-xl font-bold">
        5. Panels
      </h2>

      <p className="text-gray-600 mt-2">
        Edit your scenes and speech bubbles.
      </p>

      <div className="mt-6 space-y-8">

        {panels.map((panel, index) => (

          <div
            key={panel.id}
            className="border rounded-xl p-5"
          >

            <h3 className="font-bold text-lg">
              Panel {index + 1}
            </h3>

            <input
              className="mt-3 w-full border rounded-lg p-3"
              value={panel.scene}
              onChange={(e) =>
                updatePanel(
                  panel.id,
                  "scene",
                  e.target.value
                )
              }
            />

            <textarea
              className="mt-3 w-full h-24 border rounded-lg p-3"
              value={panel.description}
              onChange={(e) =>
                updatePanel(
                  panel.id,
                  "description",
                  e.target.value
                )
              }
            />

            <div className="mt-4 bg-gray-100 rounded-lg p-8 min-h-48">

              <div className="text-center text-gray-500">
                Image Placeholder
              </div>

              <div className="mt-6 space-y-4">

                {panel.speechBubbles.map(
                  (bubble) => (

                    <SpeechBubble
                      key={bubble.id}
                      text={bubble.text}
                      onChange={(value) =>
                        updateBubble(
                          panel.id,
                          bubble.id,
                          value
                        )
                      }
                    />

                  )
                )}

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}