"use client";

import { useState } from "react";

export default function LectureStudio() {
  const [slides, setSlides] = useState(10);
  const [audience, setAudience] = useState("Researchers");
  const [voice, setVoice] = useState("Professional");

  const [file, setFile] = useState<File | null>(null);
  const [slidesData, setSlidesData] = useState<any[]>([]);
  
  const [extractedText, setExtractedText] = useState("");
  const [showFullText, setShowFullText] = useState(false);
  const [loading, setLoading] = useState(false);

  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  async function handleUpload(selectedFile: File) {

    console.log("Uploading:", selectedFile.name);

    const formData = new FormData();

    formData.append("file", selectedFile);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    console.log("Upload result:", result);
    console.log("Extracted text returned:", result.text);
    console.log("Extracted length:", result.text?.length);

    if (!result.success) return;

    // call extract API
    const extractResponse = await fetch("/api/extract", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filename: result.filename,
      }),
    });

    const extractResult = await extractResponse.json();

    console.log("Extract result:", extractResult);

    if (extractResult.success) {
      setExtractedText(extractResult.text);
    }
  }

  async function generateSlides() {
    const response = await fetch("/api/generate-slides", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        numberOfSlides: slides,
        audience: audience,
        content: extractedText,
      }),
    });

    const result = await response.json();
    console.log("Generated slides:", result);
    setSlidesData(result.slides);
  }

  async function createPPT() {

    const response = await fetch("/api/create-ppt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        slides: slidesData,
      }),
    });


    const blob = await response.blob();


    const url = window.URL.createObjectURL(blob);


    const link = document.createElement("a");

    link.href = url;
    link.download = "ai-presentation.pptx";

    link.click();


    window.URL.revokeObjectURL(url);
  }

  async function handleExtract() {

    if (!file) {
      alert("Please upload a file first.");
      return;
    }


    try {

      setLoading(true);


      const response = await fetch("/api/extract", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          filename: file.name,
        }),

      });



      const result = await response.json();


      console.log("Extract result:", result);



      if (result.success) {

        setExtractedText(result.text);

        setShowFullText(false);

      } else {

        alert(result.error);

      }


    } catch (error) {

      console.error("Extract error:", error);

      alert(String(error));


    } finally {

      setLoading(false);

    }

  }

  async function handleSummary() {

    if (!extractedText) {
      alert("Please extract PDF text first.");
      return;
    }


    try {

      setSummaryLoading(true);


      const response = await fetch("/api/summary", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          text: extractedText,
        }),

      });


      const result = await response.json();


      console.log("Summary result:", result);


      if (result.success) {

        setSummary(result.summary);

      } else {

        alert(result.error);

      }


    } catch (error) {

      console.error("Summary error:", error);

      alert(String(error));


    } finally {

      setSummaryLoading(false);

    }

  }

  return (

    <div>

      <h1 className="text-3xl font-bold">
        Research Studio
      </h1>

      <p className="text-gray-600 mt-2">
        Convert papers into AI-generated presentations.
      </p>

      <div className="grid grid-cols-2 gap-6 mt-8">
        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold">
            Upload Paper
          </h2>

          <div className="mt-5 border-2 border-dashed rounded-xl p-10 text-center">
            <p>
              Drop PDF or DOCX here
            </p>

            <input
              type="file"
              className="mt-5"
              accept=".pdf,.doc,.docx"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];

                if (selectedFile) {

                  console.log(
                    "Selected file:",
                    selectedFile.name
                  );

                  setFile(selectedFile);
                  setExtractedText("");
                  setShowFullText(false);

                  handleUpload(selectedFile);
                }
              }}
            />

            {file && (
              <p className="mt-3 text-sm text-green-700">
                Selected: {file.name}
              </p>
            )}

          </div>

          <button
            className="mt-4 bg-blue-600 text-white px-5 py-3 rounded-lg w-full"
            onClick={generateSlides}
          >
            Generate Slides
          </button>

          <button
            className="mt-4 bg-green-600 text-white px-5 py-3 rounded-lg w-full"
            onClick={createPPT}
          >
            Create PowerPoint
          </button>

          <button
            className="mt-3 bg-purple-700 text-white px-5 py-3 rounded-lg w-full"
            onClick={handleSummary}
            disabled={summaryLoading}
          >
            {summaryLoading
              ? "Generating Summary..."
              : "Generate Summary"}
          </button>

        </div>

        {/* Settings Section */}

        <div className="bg-white rounded-xl shadow p-6">

          <h2 className="text-xl font-semibold">
            Presentation Settings
          </h2>

          <label className="block mt-5">
            Number of slides
          </label>

          <select
            className="border p-2 rounded w-full"
            value={slides}
            onChange={(e) =>
              setSlides(Number(e.target.value))
            }
          >

            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>

          <label className="block mt-5">
            Audience
          </label>

          <select
            className="border p-2 rounded w-full"
            value={audience}
            onChange={(e) =>
              setAudience(e.target.value)
            }
          >

            <option>
              Researchers
            </option>
            <option>
              Students
            </option>
            <option>
              Business Executives
            </option>

          </select>

          <label className="block mt-5">
            Voice
          </label>

          <select
            className="border p-2 rounded w-full"
            value={voice}
            onChange={(e) =>
              setVoice(e.target.value)
            }
          >

            <option>
              Professional
            </option>
            <option>
              Friendly
            </option>
            <option>
              Academic
            </option>

          </select>

        </div>
      </div>

      {/* Extracted Text */}
      {extractedText && (
        <div className="mt-8 bg-white rounded-xl shadow p-6">

          <h2 className="text-xl font-semibold">
            Extracted PDF Text
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Characters: {extractedText.length}
          </p>

          <textarea
            className="mt-4 w-full h-96 border rounded-lg p-4"
            value={
              showFullText
                ? extractedText
                : extractedText.substring(0, 2000)
            }

            readOnly

          />

          {extractedText.length > 2000 && (
            <button
              className="mt-4 bg-gray-800 text-white px-4 py-2 rounded-lg"
              onClick={() =>
                setShowFullText(!showFullText)
              }
            >
              {showFullText
                ? "Show Less"
                : "Show More"}
            </button>
          )}

        </div>

      )}

      {summary && (
        <div className="mt-8 bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold">
            AI Lecture Summary
          </h2>

          <textarea
            className="mt-4 w-full h-96 border rounded-lg p-4"
            value={summary}
            readOnly
          />

        </div>
      )}

      {slidesData.length > 0 && (
        <div className="mt-10">

          <h2 className="text-2xl font-bold">
            Generated Slides
          </h2>

          {slidesData.map((slide, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow p-6 mt-4 min-h-[500px] max-h-[600px] overflow-auto"
            >

              <h3 className="text-lg font-bold break-words">
                Slide {index + 1}: {slide.title}
              </h3>

              <ul className="mt-3 list-disc ml-6 text-base leading-6 space-y-3">
                {slide.bullets.map(
                  (bullet: string, i: number) => (
                    <li key={i} className="break-words">
                      {bullet}
                    </li>
                  )
                )}
              </ul>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}