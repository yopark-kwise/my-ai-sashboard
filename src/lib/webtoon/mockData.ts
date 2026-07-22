import { WebtoonProject } from "./types";

export const mockProject: WebtoonProject = {
  title: "Airline Passenger Forecast",

  storyIdea:
    "Forecast monthly airline passenger numbers using historical airline passenger data.",

  story:
    "This project analyzes monthly airline passenger data over several years. The historical series shows strong seasonal patterns and a long-term upward trend in passenger volume. The goal is to use the historical observations to understand the time series and generate forecasts for future months.",

  characters: [
    {
      id: "character-1",
      name: "Historical Data",
      age: "Monthly",
      appearance:
        "Historical airline passenger observations collected over time.",
      personality:
        "Shows trend, seasonality, and changes in passenger demand.",
    },
    {
      id: "character-2",
      name: "Forecast",
      age: "Future",
      appearance:
        "Predicted airline passenger values for upcoming months.",
      personality:
        "Represents expected future demand based on historical patterns.",
    },
  ],

  panels: [
    {
      id: "panel-1",
      scene: "Historical Airline Passenger Data",
      image: "",
      description:
        "Monthly airline passenger data is plotted over time to understand the historical behavior of the series.",
      speechBubbles: [
        {
          id: "bubble-1",
          text: "Let's examine the historical passenger data.",
          x: 20,
          y: 15,
        },
      ],
    },

    {
      id: "panel-2",
      scene: "Identify Trend",
      image: "",
      description:
        "The time series shows an overall upward trend, indicating that the number of airline passengers has increased over the years.",
      speechBubbles: [
        {
          id: "bubble-2",
          text: "Passenger demand is increasing over time.",
          x: 55,
          y: 20,
        },
      ],
    },

    {
      id: "panel-3",
      scene: "Identify Seasonality",
      image: "",
      description:
        "The data shows recurring seasonal patterns, with passenger demand increasing and decreasing at similar times each year.",
      speechBubbles: [
        {
          id: "bubble-3",
          text: "There is a clear seasonal pattern.",
          x: 15,
          y: 20,
        },
      ],
    },

    {
      id: "panel-4",
      scene: "Generate Forecast",
      image: "",
      description:
        "A forecasting model uses the historical airline passenger data to estimate passenger demand for future months.",
      speechBubbles: [
        {
          id: "bubble-4",
          text: "Now let's forecast future passengers.",
          x: 45,
          y: 15,
        },
      ],
    },

    {
      id: "panel-5",
      scene: "Evaluate Forecast",
      image: "",
      description:
        "Forecasted values are compared with actual observations to evaluate the accuracy of the forecasting model.",
      speechBubbles: [
        {
          id: "bubble-5",
          text: "How accurate is our forecast?",
          x: 30,
          y: 20,
        },
      ],
    },
  ],
};