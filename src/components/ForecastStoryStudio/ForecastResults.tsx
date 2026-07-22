"use client";

import { ForecastResult } from "@/lib/forecast/types";
import ForecastChart from "./ForecastChart";

type ForecastResultsProps = {
  result: ForecastResult;
  onUpdateStory: () => void;
};

export default function ForecastResults({
  result,
  onUpdateStory,
}: ForecastResultsProps) {
  return (
    <div className="space-y-6 mt-6">

      <div className="bg-white rounded-xl shadow p-6">

        <h2 className="text-xl font-bold">
          3. Forecast Results
        </h2>

        <p className="text-gray-600 mt-2">
          Review the forecast before using
          the results to develop your story.
        </p>

        <div className="grid md:grid-cols-3 gap-4 mt-6">

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              Best Model
            </p>

            <p className="text-xl font-bold mt-1">
              {result.model}
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              RMSE
            </p>

            <p className="text-xl font-bold mt-1">
              {result.rmse.toFixed(2)}
            </p>
          </div>

          <div className="border rounded-lg p-4">
            <p className="text-sm text-gray-500">
              MAPE
            </p>

            <p className="text-xl font-bold mt-1">
              {result.mape.toFixed(2)}%
            </p>
          </div>

        </div>

      </div>

      <ForecastChart
        data={result.forecasts}
      />

      <button
        type="button"
        onClick={onUpdateStory}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
      >
        Create Story from Forecast
      </button>

    </div>
  );
}