from io import BytesIO

import pandas as pd

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from statsmodels.tsa.holtwinters import ExponentialSmoothing
from statsmodels.tsa.statespace.sarimax import SARIMAX


app = FastAPI(
    title="Forecast Story Studio API",
    version="1.0.0",
)


# ---------------------------------------------------------
# CORS
# ---------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------
# Root
# ---------------------------------------------------------

@app.get("/")
def root():

    return {
        "message": "Forecast Story Studio API is running"
    }


# ---------------------------------------------------------
# Metrics
# ---------------------------------------------------------

def calculate_mae(
    actual,
    predicted,
):

    actual = pd.Series(actual)
    predicted = pd.Series(predicted)

    return float(
        (actual - predicted)
        .abs()
        .mean()
    )


def calculate_rmse(
    actual,
    predicted,
):

    actual = pd.Series(actual)
    predicted = pd.Series(predicted)

    return float(
        (
            (actual - predicted) ** 2
        )
        .mean()
        ** 0.5
    )


def calculate_mape(
    actual,
    predicted,
):

    actual = pd.Series(actual)
    predicted = pd.Series(predicted)

    # Avoid division by zero
    non_zero = actual != 0

    if non_zero.sum() == 0:

        return None

    return float(
        (
            (
                (
                    actual[non_zero]
                    -
                    predicted[non_zero]
                )
                /
                actual[non_zero]
            )
            .abs()
            .mean()
        )
        * 100
    )


# ---------------------------------------------------------
# ETS
# ---------------------------------------------------------

def run_ets(
    train,
    horizon,
):

    model = ExponentialSmoothing(

        train,

        trend="add",

        seasonal="add",

        seasonal_periods=12,

    ).fit()

    forecast = model.forecast(
        horizon
    )

    return forecast


# ---------------------------------------------------------
# ARIMA / SARIMA
# ---------------------------------------------------------

def run_arima(
    train,
    horizon,
):

    model = SARIMAX(

        train,

        order=(
            1,
            1,
            1,
        ),

        seasonal_order=(
            1,
            1,
            1,
            12,
        ),

        enforce_stationarity=False,

        enforce_invertibility=False,

    ).fit(
        disp=False
    )

    forecast = model.forecast(
        horizon
    )

    return forecast


# ---------------------------------------------------------
# Main Forecast API
# ---------------------------------------------------------

@app.post("/forecast")
async def forecast(

    file: UploadFile = File(...),

    date_column: str = "Month",

    target_column: str = "Passengers",

    horizon: int = 12,

):

    try:

        # -------------------------------------------------
        # 1. Validate horizon
        # -------------------------------------------------

        if horizon <= 0:

            raise HTTPException(

                status_code=400,

                detail=(
                    "Forecast horizon "
                    "must be greater than zero."
                ),

            )


        # -------------------------------------------------
        # 2. Read CSV
        # -------------------------------------------------

        contents = await file.read()

        df = pd.read_csv(
            BytesIO(contents)
        )


        # -------------------------------------------------
        # 3. Validate columns
        # -------------------------------------------------

        if date_column not in df.columns:

            raise HTTPException(

                status_code=400,

                detail=(
                    f"Date column "
                    f"'{date_column}' "
                    "was not found."
                ),

            )


        if target_column not in df.columns:

            raise HTTPException(

                status_code=400,

                detail=(
                    f"Target column "
                    f"'{target_column}' "
                    "was not found."
                ),

            )


        # -------------------------------------------------
        # 4. Convert date
        # -------------------------------------------------

        df[date_column] = pd.to_datetime(

            df[date_column],

            errors="coerce",

        )


        # -------------------------------------------------
        # 5. Convert target
        # -------------------------------------------------

        df[target_column] = pd.to_numeric(

            df[target_column],

            errors="coerce",

        )


        # -------------------------------------------------
        # 6. Keep only required columns
        # -------------------------------------------------

        df = df[
            [
                date_column,
                target_column,
            ]
        ]


        # -------------------------------------------------
        # 7. Remove missing data
        # -------------------------------------------------

        df = df.dropna()


        # -------------------------------------------------
        # 8. Sort data
        # -------------------------------------------------

        df = df.sort_values(

            date_column

        )


        # -------------------------------------------------
        # 9. Remove duplicate dates
        # -------------------------------------------------

        df = df.drop_duplicates(

            subset=[
                date_column
            ],

            keep="last",

        )


        # -------------------------------------------------
        # 10. Create time series
        # -------------------------------------------------

        series = pd.Series(

            df[target_column].values,

            index=df[date_column],

        )


        # -------------------------------------------------
        # 11. Set monthly frequency
        # -------------------------------------------------

        series = series.asfreq(

            "MS"

        )


        # -------------------------------------------------
        # 12. Interpolate missing observations
        # -------------------------------------------------

        series = series.interpolate()


        # -------------------------------------------------
        # 13. Validate number of observations
        # -------------------------------------------------

        if len(series) < 24:

            raise HTTPException(

                status_code=400,

                detail=(
                    "At least 24 monthly "
                    "observations are required."
                ),

            )


        # -------------------------------------------------
        # 14. Last historical date
        # -------------------------------------------------

        last_date = series.index[-1]


        # -------------------------------------------------
        # 15. Train/Test split
        #
        # Use last 12 months as validation data
        # -------------------------------------------------

        validation_size = min(

            horizon,

            12,

        )


        train = series.iloc[
            :-validation_size
        ]


        test = series.iloc[
            -validation_size:
        ]


        # -------------------------------------------------
        # 16. Run ETS validation forecast
        # -------------------------------------------------

        ets_validation = run_ets(

            train,

            validation_size,

        )


        # -------------------------------------------------
        # 17. Run ARIMA validation forecast
        # -------------------------------------------------

        arima_validation = run_arima(

            train,

            validation_size,

        )


        # -------------------------------------------------
        # 18. Calculate ETS metrics
        # -------------------------------------------------

        ets_mae = calculate_mae(

            test,

            ets_validation,

        )


        ets_rmse = calculate_rmse(

            test,

            ets_validation,

        )


        ets_mape = calculate_mape(

            test,

            ets_validation,

        )


        # -------------------------------------------------
        # 19. Calculate ARIMA metrics
        # -------------------------------------------------

        arima_mae = calculate_mae(

            test,

            arima_validation,

        )


        arima_rmse = calculate_rmse(

            test,

            arima_validation,

        )


        arima_mape = calculate_mape(

            test,

            arima_validation,

        )


        # -------------------------------------------------
        # 20. Compare models
        #
        # RMSE is used as primary selection metric
        # -------------------------------------------------

        model_metrics = [

            {

                "model": "ETS",

                "engine": "Python",

                "MAE": round(
                    ets_mae,
                    2,
                ),

                "RMSE": round(
                    ets_rmse,
                    2,
                ),

                "MAPE": (
                    round(
                        ets_mape,
                        2,
                    )
                    if ets_mape is not None
                    else None
                ),

            },

            {

                "model": "ARIMA",

                "engine": "Python",

                "MAE": round(
                    arima_mae,
                    2,
                ),

                "RMSE": round(
                    arima_rmse,
                    2,
                ),

                "MAPE": (

                    round(
                        arima_mape,
                        2,
                    )

                    if arima_mape is not None

                    else None

                ),

            },

        ]


        # -------------------------------------------------
        # 21. Select best model
        # -------------------------------------------------

        best_model = min(

            model_metrics,

            key=lambda x: x["RMSE"],

        )


        best_model_name = (

            best_model["model"]

        )


        # -------------------------------------------------
        # 22. Refit best model on ALL data
        # -------------------------------------------------

        if best_model_name == "ETS":

            final_forecast = run_ets(

                series,

                horizon,

            )

        else:

            final_forecast = run_arima(

                series,

                horizon,

            )


        # -------------------------------------------------
        # 23. Create future dates
        # -------------------------------------------------

        forecast_dates = pd.date_range(

            start=(

                last_date

                +

                pd.offsets.MonthBegin(
                    1
                )

            ),

            periods=horizon,

            freq="MS",

        )


        # -------------------------------------------------
        # 24. Build final forecast
        # -------------------------------------------------

        forecast_results = []


        for date, value in zip(

            forecast_dates,

            final_forecast,

        ):

            forecast_results.append(

                {

                    "date": date.strftime(

                        "%Y-%m"

                    ),

                    "value": round(

                        float(value),

                        2,

                    ),

                }

            )


        # -------------------------------------------------
        # 25. Return response
        # -------------------------------------------------

        return {

            "success": True,

            "file_name": file.filename,

            "history": {

                "rows": len(series),

                "last_date": (

                    last_date.strftime(

                        "%Y-%m"

                    )

                ),

                "target": target_column,

            },

            "validation": {

                "periods": validation_size,

            },

            "model_comparison": (

                model_metrics

            ),

            "best_model": {

                "model": best_model_name,

                "engine": "Python",

                "MAE": best_model["MAE"],

                "RMSE": best_model["RMSE"],

                "MAPE": best_model["MAPE"],

            },

            "forecast": {

                "model": best_model_name,

                "horizon": horizon,

                "values": forecast_results,

            },

        }


    except HTTPException:

        raise


    except Exception as e:

        raise HTTPException(

            status_code=500,

            detail=str(e),

        )