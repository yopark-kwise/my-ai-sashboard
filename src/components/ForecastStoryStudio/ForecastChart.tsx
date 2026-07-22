"use client";

import { ForecastPoint } from "@/lib/forecast/types";

type ForecastChartProps = {
  data: ForecastPoint[];
};

export default function ForecastChart({
  data,
}: ForecastChartProps) {

  return (
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-xl font-bold mb-6">
        Forecast Values
      </h2>

      <div className="space-y-3">

        {data.map((point) => {

          const value =
            point.forecast ??
            point.actual ??
            0;

          const width =
            Math.min(
              (value / 700) * 100,
              100
            );

          return (
            <div
              key={point.date}
              className="flex items-center gap-4"
            >

              <div className="w-24 text-sm text-gray-600">
                {point.date}
              </div>

              <div className="flex-1 bg-gray-100 rounded-full h-6">

                <div
                  className="bg-blue-500 h-6 rounded-full"
                  style={{
                    width: `${width}%`,
                  }}
                />

              </div>

              <div className="w-20 text-right font-semibold">
                {value}
              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}