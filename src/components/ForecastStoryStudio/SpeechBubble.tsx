"use client";

type SpeechBubbleProps = {
  text: string;
  onChange: (value: string) => void;
};

export default function SpeechBubble({
  text,
  onChange,
}: SpeechBubbleProps) {
  return (
    <div className="bg-white border-2 border-black rounded-full px-5 py-3 shadow">
      <input
        className="w-full text-center outline-none"
        value={text}
        onChange={(e) =>
          onChange(e.target.value)
        }
      />
    </div>
  );
}