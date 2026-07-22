"use client";

type ForecastInputProps = {
  horizon: number;
  setHorizon: (value: number) => void;
  onRunForecast: () => void;
  loading: boolean;
};

export default function ForecastInput({
  horizon,
  setHorizon,
  onRunForecast,
  loading,
}: ForecastInputProps) {
  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">

      <h2 className="text-xl font-bold">
        2. Airline Data & Forecast
      </h2>

      <p className="text-gray-600 mt-2">
        Analyze airline passenger data and
        generate a future forecast.
      </p>

      <div className="flex flex-wrap items-center gap-4 mt-6">

        <label
          htmlFor="forecast-horizon"
          className="font-medium"
        >
          Forecast Horizon
        </label>

        <select
          id="forecast-horizon"
          value={horizon}
          onChange={(event) =>
            setHorizon(
              Number(event.target.value)
            )
          }
          className="border rounded-lg p-2"
        >
          <option value={6}>
            6 months
          </option>

          <option value={12}>
            12 months
          </option>

          <option value={24}>
            24 months
          </option>
        </select>

        <button
          onClick={onRunForecast}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading
            ? "Running Forecast..."
            : "Run Forecast"}
        </button>

      </div>

    </div>
  );
}