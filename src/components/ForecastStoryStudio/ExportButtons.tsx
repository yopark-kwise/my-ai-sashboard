"use client";

export default function ExportButtons() {

  function handlePNG() {
    alert(
      "PNG export will be added next."
    );
  }

  function handlePDF() {
    alert(
      "PDF export will be added next."
    );
  }

  function handleYouTube() {
    alert(
      "YouTube publishing will be added later."
    );
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">

      <h2 className="text-xl font-bold">
        8. Export & Publish
      </h2>

      <div className="flex flex-wrap gap-3 mt-5">

        <button
          onClick={handlePNG}
          className="px-5 py-2 rounded-lg bg-black text-white"
        >
          Export PNG
        </button>

        <button
          onClick={handlePDF}
          className="px-5 py-2 rounded-lg border"
        >
          Export PDF
        </button>

        <button
          onClick={handleYouTube}
          className="px-5 py-2 rounded-lg border"
        >
          Publish to YouTube
        </button>

      </div>

    </div>
  );
}