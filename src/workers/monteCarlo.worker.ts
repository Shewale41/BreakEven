import { simulatePath, SimulationInputs } from '../lib/finance';
import {
  SP500_ANNUAL_RETURNS,
  HOME_APPRECIATION_MEAN,
  HOME_APPRECIATION_STD,
  RENT_INFLATION_MEAN,
  RENT_INFLATION_STD
} from '../lib/historicalReturns';

// Box-Muller transform for sampling a normal distribution in the browser
// with no external stats library.
function sampleNormal(mean: number, std: number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return mean + z * std;
}

function sampleHistoricalReturn(): number {
  const idx = Math.floor(Math.random() * SP500_ANNUAL_RETURNS.length);
  return SP500_ANNUAL_RETURNS[idx];
}

export interface WorkerRequest {
  inputs: SimulationInputs;
}

export interface WorkerResponse {
  type: 'progress' | 'done';
  progress?: number;
  percentiles?: { year: number; p10: number; p50: number; p90: number }[];
  probabilityBuyingWins?: number;
}

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { inputs } = e.data;
  const { horizonYears, numSimulations, simulationMode, investmentReturnPct, investmentReturnStdPct } = inputs;

  // yearlyResults[year] = array of net-worth-deltas across all simulation runs
  const yearlyResults: number[][] = Array.from({ length: horizonYears }, () => []);
  let buyingWinsCount = 0;

  const reportEvery = Math.max(1, Math.floor(numSimulations / 20));

  for (let sim = 0; sim < numSimulations; sim++) {
    const investmentReturns: number[] = [];
    const homeAppreciation: number[] = [];
    const rentGrowth: number[] = [];

    for (let y = 0; y < horizonYears; y++) {
      if (simulationMode === 'historical') {
        investmentReturns.push(sampleHistoricalReturn());
      } else {
        investmentReturns.push(sampleNormal(investmentReturnPct / 100, investmentReturnStdPct / 100));
      }
      homeAppreciation.push(sampleNormal(HOME_APPRECIATION_MEAN, HOME_APPRECIATION_STD));
      rentGrowth.push(Math.max(0, sampleNormal(RENT_INFLATION_MEAN, RENT_INFLATION_STD)));
    }

    const path = simulatePath(inputs, investmentReturns, homeAppreciation, rentGrowth);
    path.forEach((delta, year) => yearlyResults[year].push(delta));

    if (path[path.length - 1] > 0) buyingWinsCount++;

    if (sim % reportEvery === 0) {
      const progress: WorkerResponse = { type: 'progress', progress: sim / numSimulations };
      (self as unknown as Worker).postMessage(progress);
    }
  }

  const percentiles = yearlyResults.map((deltas, i) => {
    const sorted = [...deltas].sort((a, b) => a - b);
    const pick = (p: number) => sorted[Math.floor(p * (sorted.length - 1))];
    return {
      year: i + 1,
      p10: pick(0.1),
      p50: pick(0.5),
      p90: pick(0.9)
    };
  });

  const response: WorkerResponse = {
    type: 'done',
    percentiles,
    probabilityBuyingWins: buyingWinsCount / numSimulations
  };
  (self as unknown as Worker).postMessage(response);
};

export {};
