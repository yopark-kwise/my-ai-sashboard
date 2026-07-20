"use client";

import { useState } from "react";

export default function LectureStudio() {
  const [slides, setSlides] = useState(10);
  const [audience, setAudience] = useState("Researchers");
  const [voice, setVoice] = useState("Professional");
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");

  async function handleUpload() {
    if (!file) {
      alert("Please choose a PDF or DOCX first.");
      return;
    }

    console.log("Upload file:", file.name);
    console.log("Upload size:", file.size);
    console.log("Upload type:", file.type);

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    console.log("Upload response:", result);

    alert(JSON.stringify(result, null, 2));
  }


  async function handleExtract() {
    if (!file) {
      alert("Please choose a file first.");
      return;
    }

    console.log("Extract filename:", file.name);

    const response = await fetch("/api/extract", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filename: file.name,
      }),
    });


    console.log("HTTP status:", response.status);
    console.log("Content-Type:", response.headers.get("content-type"));


    const rawText = await response.text();

    console.log("Raw response:", rawText);


    try {
      const result = JSON.parse(rawText);

      console.log("Parsed JSON:", result);


      if (result.success) {
        setExtractedText(result.text || "");

        alert(
          "Extract success:\n\n" +
          (result.text || "").substring(0, 500)
        );
      } else {
        alert(
          "Extract failed:\n\n" +
          result.error
        );
      }

    } catch (error) {

      console.error(
        "Response is not JSON:",
        error
      );

      alert(
        "Server returned non-JSON response. Check terminal."
      );
    }
  }


  return (
    <div>

      <h1 className="text-3xl font-bold">
        Lecture Studio
      </h1>


      <p className="text-gray-600 mt-2">
        Convert papers into AI-generated presentations.
      </p>



      <div className="grid grid-cols-2 gap-6 mt-8">


        {/* Upload */}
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

                if (
                  e.target.files &&
                  e.target.files.length > 0
                ) {

                  const selectedFile =
                    e.target.files[0];

                  console.log(
                    "Selected file:",
                    selectedFile.name
                  );


                  setFile(selectedFile);
                }

              }}
            />


            {file && (
              <p className="mt-3 text-sm text-green-700">
                Selected: {file.name}
              </p>
            )}

          </div>

        </div>



        {/* Settings */}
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



          <button
            className="mt-8 bg-black text-white px-5 py-3 rounded-lg w-full"
            onClick={handleUpload}
          >
            Upload Test
          </button>



          <button
            className="mt-3 bg-blue-600 text-white px-5 py-3 rounded-lg w-full"
            onClick={handleExtract}
          >
            Extract Test
          </button>


        </div>

      </div>



      {/* Extracted Text Preview */}

      {extractedText && (

        <div className="mt-8 bg-white rounded-xl shadow p-6">

          <h2 className="text-xl font-semibold">
            Extracted Text Preview
          </h2>


          <pre className="mt-4 whitespace-pre-wrap text-sm">
            {extractedText.substring(0, 3000)}
          </pre>


        </div>

      )}


    </div>
  );
}
