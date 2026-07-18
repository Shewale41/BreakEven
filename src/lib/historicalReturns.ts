// Historical S&P 500 total annual returns (price + dividends), approximate, 1974-2023.
// Source: public domain / widely-published annual return series (e.g. NYU Stern / Damodaran dataset).
// Used only as a sampling pool for the historical-bootstrap simulation mode -
// no external API or network call is needed, the dataset ships with the app.
export const SP500_ANNUAL_RETURNS: number[] = [
  -0.2647, 0.3720, 0.2384, -0.0718, 0.0656, 0.1844, 0.3242, -0.0491, 0.2141,
  0.2251, 0.0627, 0.3273, 0.1867, 0.0525, 0.1661, 0.3169, -0.0310, 0.3047,
  0.0762, 0.1008, 0.0132, 0.3758, 0.2296, 0.3336, 0.2858, 0.2104, -0.0910,
  -0.1189, -0.2210, 0.2868, 0.1088, 0.0491, 0.1579, 0.0549, -0.3700, 0.2646,
  0.1506, 0.0211, 0.1600, 0.3239, 0.1369, 0.0138, 0.1196, 0.2183, -0.0438,
  0.3149, 0.1840, 0.2879, -0.1810, 0.2871
];

// Historical average rent inflation (US CPI rent-of-shelter component, approximate annual %).
export const RENT_INFLATION_MEAN = 0.037;
export const RENT_INFLATION_STD = 0.015;

// Historical home price appreciation (US, long-run average, approximate).
export const HOME_APPRECIATION_MEAN = 0.038;
export const HOME_APPRECIATION_STD = 0.06;
