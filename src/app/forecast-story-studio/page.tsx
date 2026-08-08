"use client";

import { useState } from "react";

import StoryIdea from "@/components/ForecastStoryStudio/StoryIdea";
import ForecastResults from "@/components/ForecastStoryStudio/ForecastResults";
import StoryEditor from "@/components/ForecastStoryStudio/StoryEditor";
import CharacterCard from "@/components/ForecastStoryStudio/CharacterCard";
import PanelEditor from "@/components/ForecastStoryStudio/PanelEditor";
import WebtoonPreview from "@/components/ForecastStoryStudio/WebtoonPreview";
import ExportButtons from "@/components/ForecastStoryStudio/ExportButtons";

import { mockProject } from "@/lib/webtoon/mockData";
import { Character } from "@/lib/webtoon/types";

import { ForecastResult } from "@/lib/forecast/types";

export default function ForecastStoryStudio() {
  const forecastApiBase =
    process.env.NEXT_PUBLIC_FORECAST_API_BASE ||
    "http://127.0.0.1:8000";

  // =====================================================
  // STEP CONTROL
  // =====================================================

  const [step, setStep] = useState(1);


  // =====================================================
  // STORY IDEA
  // =====================================================

  const [storyIdea, setStoryIdea] =
    useState("");

  const [title, setTitle] =
    useState("");

  const [story, setStory] =
    useState("");


  // =====================================================
  // DATA UPLOAD
  // =====================================================

  const [file, setFile] =
    useState<File | null>(null);

  const [fileName, setFileName] =
    useState("");


  // =====================================================
  // FORECAST
  // =====================================================

  const [horizon, setHorizon] =
    useState(12);

  const [loading, setLoading] =
    useState(false);

  const [forecastResult, setForecastResult] =
    useState<ForecastResult | null>(null);


  // =====================================================
  // CHARACTERS
  // =====================================================

  const [characters, setCharacters] =
    useState(
      mockProject.characters
    );


  // =====================================================
  // PANELS
  // =====================================================

  const [panels, setPanels] =
    useState(
      mockProject.panels
    );


  // =====================================================
  // STEP 1
  // CREATE STORY DRAFT
  // =====================================================

  function createStoryDraft() {

    if (!storyIdea.trim()) {

      alert(
        "Please enter your story idea first."
      );

      return;
    }

    const trimmedIdea =
      storyIdea.trim();

    const suggestedTitle =
      trimmedIdea
        .split(/\s+/)
        .slice(0, 6)
        .join(" ");

    setTitle(
      suggestedTitle
        ? `Forecast Story: ${suggestedTitle}`
        : "Forecast Story"
    );

    setStory(
      `This story explores ${trimmedIdea}. The journey begins by examining the data and discovering what the future may hold.`
    );


    // Go to Data & Forecast

    setStep(2);
  }


  // =====================================================
  // STEP 2
  // HANDLE FILE UPLOAD
  // =====================================================

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {

    const selectedFile =
      event.target.files?.[0];

    if (!selectedFile) {
      return;
    }


    setFile(
      selectedFile
    );


    setFileName(
      selectedFile.name
    );
  }


  // =====================================================
  // STEP 2
  // RUN FORECAST
  // =====================================================

// =====================================================
// STEP 2
// RUN REAL PYTHON FORECAST
// =====================================================

  async function runForecast() {
    if (!file) {
      alert(
        "Please upload a CSV data file first."
      );

      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append(
        "file",
        file
      );

      const response = await fetch(
        `${forecastApiBase}/forecast?horizon=${horizon}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Forecast API failed."
        );
      }

      const result: ForecastResult = {
        model:
          data.best_model.model,

        mae:
          Number(
            data.best_model.MAE
          ),

        rmse:
          Number(
            data.best_model.RMSE
          ),

        mape:
          Number(
            data.best_model.MAPE
          ),

        forecasts:
          data.forecast.values.map(
            (
              item: {
                date: string;
                value: number;
              }
            ) => ({
              date:
                item.date,

              forecast:
                Number(
                  item.value
                ),
            })
          ),
      };

      setForecastResult(
        result
      );

      setStep(3);

    } catch (error) {

      console.error(
        "Forecast error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Unable to generate forecast."
      );

    } finally {

      setLoading(false);

    }
  }

  // =====================================================
  // STEP 3
  // CREATE STORY FROM FORECAST
  // =====================================================

  function updateStoryWithForecast() {

    if (!forecastResult) {
      return;
    }

    const firstPoint =
      forecastResult.forecasts[0];

    const lastPoint =
      forecastResult.forecasts[
        forecastResult.forecasts.length - 1
      ];

    const firstValue =
      firstPoint?.forecast;

    const lastValue =
      lastPoint?.forecast;

    const trendSummary =
      typeof firstValue ===
        "number" &&
      typeof lastValue === "number"
        ? lastValue >
          firstValue
          ? "an upward trend"
          : lastValue <
            firstValue
          ? "a downward trend"
          : "a stable trend"
        : "a meaningful trend";


    setStory(
      `${story}

The forecast analysis provides additional insight into the future based on the uploaded data file "${fileName}".

The selected forecasting model is ${forecastResult.model}. The model has an RMSE of ${forecastResult.rmse.toFixed(
        2
      )} and a MAPE of ${forecastResult.mape.toFixed(
        2
      )}%.

The forecast suggests ${trendSummary} over the coming periods. This forecast becomes an important part of the story and helps visualize what may happen in the future.`
    );


    // Go to Story

    setStep(4);
  }


  // =====================================================
  // STEP 4
  // CONTINUE TO CHARACTERS
  // =====================================================

  function continueToCharacters() {

    setStep(5);
  }


  // =====================================================
  // UPDATE CHARACTER
  // =====================================================

  function updateCharacter(
    id: string,
    field: keyof Character,
    value: string
  ) {

    setCharacters(

      characters.map(

        (character) =>

          character.id === id

            ? {
                ...character,
                [field]: value,
              }

            : character

      )

    );
  }


  // =====================================================
  // STEP 5
  // CONTINUE TO PANELS
  // =====================================================

  function continueToPanels() {

    setStep(6);
  }


  // =====================================================
  // STEP 6
  // CONTINUE TO PREVIEW
  // =====================================================

  function continueToPreview() {

    setStep(7);
  }


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <main className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-5xl mx-auto">


        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <h1 className="text-3xl font-bold">

          Forecast Story Studio

        </h1>


        <p className="text-gray-600 mt-2">

          Turn ideas and data forecasts into
          visual stories.

        </p>


        {/* ================================================= */}
        {/* PROGRESS */}
        {/* ================================================= */}

        <div className="flex flex-wrap gap-2 mt-6 mb-6">

          {[
            "Idea",
            "Data",
            "Forecast",
            "Story",
            "Characters",
            "Panels",
            "Preview",
            "Export",
          ].map(

            (name, index) => {

              const stepNumber =
                index + 1;


              return (

                <div

                  key={name}

                  className={`
                    px-3
                    py-2
                    rounded-lg
                    text-sm
                    ${
                      step === stepNumber

                        ? "bg-blue-600 text-white"

                        : step > stepNumber

                        ? "bg-green-100 text-green-700"

                        : "bg-gray-200 text-gray-500"
                    }
                  `}

                >

                  {stepNumber}.
                  {" "}
                  {name}

                </div>

              );

            }

          )}

        </div>


        {/* ================================================= */}
        {/* STEP 1 — IDEA */}
        {/* ================================================= */}

        {step === 1 && (

          <StoryIdea

            storyIdea={
              storyIdea
            }

            setStoryIdea={
              setStoryIdea
            }

            onCreateStory={
              createStoryDraft
            }

          />

        )}


        {/* ================================================= */}
        {/* STEP 2 — DATA */}
        {/* ================================================= */}

        {step === 2 && (

          <div>

            <div className="bg-white rounded-xl shadow p-6 mt-6">

              <h2 className="text-xl font-bold">

                2. Data

              </h2>


              <p className="text-gray-600 mt-2">

                Upload your time-series data
                and generate a future forecast.

              </p>


              {/* ----------------------------------------- */}
              {/* FILE UPLOAD */}
              {/* ----------------------------------------- */}

              <div className="mt-6">

                <label className="block font-medium mb-2">

                  Upload Data

                </label>


                <input

                  type="file"

                  accept=".csv"

                  onChange={
                    handleFileChange
                  }

                  className="block w-full text-sm text-gray-600 border rounded-lg p-3"

                />


                {fileName && (

                  <p className="mt-3 text-sm text-green-700">

                    Selected file:
                    {" "}
                    <strong>
                      {fileName}
                    </strong>

                  </p>

                )}

              </div>


              {/* ----------------------------------------- */}
              {/* FORECAST HORIZON */}
              {/* ----------------------------------------- */}

              <div className="mt-6">

                <label className="block font-medium mb-2">

                  Forecast Horizon

                </label>


                <select

                  value={
                    horizon
                  }

                  onChange={

                    (event) =>

                      setHorizon(

                        Number(
                          event.target.value
                        )

                      )

                  }

                  className="border rounded-lg p-3"

                >

                  <option value={6}>

                    6 periods

                  </option>


                  <option value={12}>

                    12 periods

                  </option>


                  <option value={24}>

                    24 periods

                  </option>

                </select>

              </div>


              {/* ----------------------------------------- */}
              {/* RUN FORECAST */}
              {/* ----------------------------------------- */}

              <button

                type="button"

                onClick={
                  runForecast
                }

                disabled={
                  loading
                }

                className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"

              >

                {loading

                  ? "Running Forecast..."

                  : "Run Forecast"

                }

              </button>

            </div>


            {/* ----------------------------------------- */}
            {/* BACK BUTTON */}
            {/* ----------------------------------------- */}

            <button

              type="button"

              onClick={() =>
                setStep(1)
              }

              className="mt-4 px-5 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"

            >

              ← Back to Story Idea

            </button>

          </div>

        )}


        {/* ================================================= */}
        {/* STEP 3 — FORECAST RESULTS */}
        {/* ================================================= */}

        {step === 3 &&
          forecastResult && (

            <div>

              <ForecastResults

                result={
                  forecastResult
                }

                onUpdateStory={
                  updateStoryWithForecast
                }

              />


              <button

                type="button"

                onClick={() =>
                  setStep(2)
                }

                className="mt-4 px-5 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"

              >

                ← Back to Data

              </button>

            </div>

          )}


        {/* ================================================= */}
        {/* STEP 4 — STORY */}
        {/* ================================================= */}

        {step === 4 && (

          <div>

            <StoryEditor

              title={
                title
              }

              story={
                story
              }

              setTitle={
                setTitle
              }

              setStory={
                setStory
              }

            />


            <div className="flex gap-3 mt-6">

              <button

                type="button"

                onClick={() =>
                  setStep(3)
                }

                className="px-5 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"

              >

                ← Back to Forecast

              </button>


              <button

                type="button"

                onClick={
                  continueToCharacters
                }

                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"

              >

                Continue to Characters →

              </button>

            </div>

          </div>

        )}


        {/* ================================================= */}
        {/* STEP 5 — CHARACTERS */}
        {/* ================================================= */}

        {step === 5 && (

          <div className="bg-white rounded-xl shadow p-6 mt-6">

            <h2 className="text-xl font-bold">

              5. Characters

            </h2>


            <p className="text-gray-600 mt-2">

              Create the characters who will
              bring your story to life.

            </p>


            <div className="grid md:grid-cols-2 gap-5 mt-5">

              {characters.map(

                (character) => (

                  <CharacterCard

                    key={
                      character.id
                    }

                    character={
                      character
                    }

                    onChange={
                      updateCharacter
                    }

                  />

                )

              )}

            </div>


            <div className="flex gap-3 mt-6">

              <button

                type="button"

                onClick={() =>
                  setStep(4)
                }

                className="px-5 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"

              >

                ← Back to Story

              </button>


              <button

                type="button"

                onClick={
                  continueToPanels
                }

                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"

              >

                Continue to Panels →

              </button>

            </div>

          </div>

        )}


        {/* ================================================= */}
        {/* STEP 6 — PANELS */}
        {/* ================================================= */}

        {step === 6 && (

          <div>

            <PanelEditor

              panels={
                panels
              }

              setPanels={
                setPanels
              }

            />


            <div className="flex gap-3 mt-6">

              <button

                type="button"

                onClick={() =>
                  setStep(5)
                }

                className="px-5 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"

              >

                ← Back to Characters

              </button>


              <button

                type="button"

                onClick={
                  continueToPreview
                }

                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"

              >

                Continue to Preview →

              </button>

            </div>

          </div>

        )}


        {/* ================================================= */}
        {/* STEP 7 — PREVIEW & EXPORT */}
        {/* ================================================= */}

        {step === 7 && (

          <div>

            <WebtoonPreview

              title={
                title
              }

              panels={
                panels
              }

            />


            <div className="flex gap-3 mt-6">

              <button

                type="button"

                onClick={() =>
                  setStep(6)
                }

                className="px-5 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"

              >

                ← Back to Panels

              </button>

            </div>


            <div className="mt-6">

              <ExportButtons />

            </div>

          </div>

        )}

      </div>

    </main>

  );
}