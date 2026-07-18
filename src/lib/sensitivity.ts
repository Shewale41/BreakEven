import { SimulationInputs, simulatePath } from './finance';
import { SP500_ANNUAL_RETURNS, HOME_APPRECIATION_MEAN } from './historicalReturns';

const HISTORICAL_MEAN_RETURN =
  SP500_ANNUAL_RETURNS.reduce((a, b) => a + b, 0) / SP500_ANNUAL_RETURNS.length;

export interface SensitivityRow {
  label: string;
  low: number;
  high: number;
  baseline: number;
}

/** Runs one deterministic path (flat expected-value assumptions, no randomness) for fast what-if comparisons. */
function deterministicFinalDelta(inputs: SimulationInputs): number {
  const meanReturn =
    inputs.simulationMode === 'historical' ? HISTORICAL_MEAN_RETURN : inputs.investmentReturnPct / 100;
  const years = inputs.horizonYears;
  const returns = Array(years).fill(meanReturn);
  const appreciation = Array(years).fill(HOME_APPRECIATION_MEAN);
  const rentGrowth = Array(years).fill(inputs.rentGrowthPct / 100);
  const path = simulatePath(inputs, returns, appreciation, rentGrowth);
  return path[path.length - 1];
}

interface Perturbation {
  label: string;
  key: keyof SimulationInputs;
  deltaFrac: number; // e.g. 0.2 for +/-20%
}

const PERTURBATIONS: Perturbation[] = [
  { label: 'Home price', key: 'homePrice', deltaFrac: 0.15 },
  { label: 'Mortgage rate', key: 'mortgageRatePct', deltaFrac: 0.25 },
  { label: 'Monthly rent', key: 'monthlyRent', deltaFrac: 0.2 },
  { label: 'Rent growth', key: 'rentGrowthPct', deltaFrac: 0.3 },
  { label: 'Down payment %', key: 'downPaymentPct', deltaFrac: 0.3 },
  { label: 'Maintenance %', key: 'maintenancePct', deltaFrac: 0.3 },
  {
    label: 'Market return assumption',
    key: 'investmentReturnPct',
    deltaFrac: 0.25
  }
];

/** Computes, for each input, how much the final-year outcome swings when that input moves +/- deltaFrac. */
export function computeSensitivity(baseInputs: SimulationInputs): SensitivityRow[] {
  const baseline = deterministicFinalDelta(baseInputs);

  const rows = PERTURBATIONS
    // Skip the market-return-assumption perturbation when in historical mode -
    // it isn't a user-controlled input in that mode.
    .filter((p) => !(p.key === 'investmentReturnPct' && baseInputs.simulationMode === 'historical'))
    .map((p) => {
      const baseValue = baseInputs[p.key] as number;
      const lowInputs = { ...baseInputs, [p.key]: baseValue * (1 - p.deltaFrac) };
      const highInputs = { ...baseInputs, [p.key]: baseValue * (1 + p.deltaFrac) };
      const lowResult = deterministicFinalDelta(lowInputs);
      const highResult = deterministicFinalDelta(highInputs);
      return {
        label: p.label,
        low: Math.min(lowResult, highResult),
        high: Math.max(lowResult, highResult),
        baseline
      };
    });

  return rows.sort((a, b) => Math.abs(b.high - b.low) - Math.abs(a.high - a.low));
}
