export type ForecastPoint = {
  date: string;
  actual?: number;
  forecast?: number;
};

export type ForecastResult = {
  model: string;
  mae: number;
  rmse: number;
  mape: number;
  forecasts: ForecastPoint[];
};