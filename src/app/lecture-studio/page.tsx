"use client";

import { useState } from "react";

export default function LectureStudio() {
  const [slides, setSlides] = useState(10);
  const [audience, setAudience] = useState("Researchers");
  const [voice, setVoice] = useState("Professional");

  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [showFullText, setShowFullText] = useState(false);
  const [loading, setLoading] = useState(false);

const [summary, setSummary] = useState("");
const [summaryLoading, setSummaryLoading] = useState(false);

  async function handleUpload() {
    if (!file) {
      alert("Please choose a PDF or DOCX first.");
      return;
    }


    const formData = new FormData();

    formData.append("file", file);


    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });


    const result = await response.json();

    console.log("Upload result:", result);

    alert(JSON.stringify(result, null, 2));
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
        Lecture Studio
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

                if (
                  e.target.files &&
                  e.target.files.length > 0
                ) {

                  setFile(e.target.files[0]);

                  setExtractedText("");

                  setShowFullText(false);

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

            className="mt-5 bg-blue-600 text-white px-5 py-3 rounded-lg w-full"

            onClick={handleUpload}

          >

            Upload Test

          </button>




          <button

            className="mt-3 bg-green-700 text-white px-5 py-3 rounded-lg w-full"

            onClick={handleExtract}

            disabled={loading}

          >

            {loading ? "Extracting..." : "Extract Test"}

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


    </div>

  );
}