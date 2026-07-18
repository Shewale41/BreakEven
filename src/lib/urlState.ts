import { SimulationInputs, DEFAULT_INPUTS } from './finance';

const KEYS: (keyof SimulationInputs)[] = [
  'homePrice',
  'downPaymentPct',
  'mortgageRatePct',
  'mortgageTermYears',
  'propertyTaxPct',
  'maintenancePct',
  'homeInsuranceAnnual',
  'monthlyRent',
  'rentGrowthPct',
  'investmentReturnPct',
  'investmentReturnStdPct',
  'horizonYears',
  'closingCostPct',
  'sellingCostPct',
  'simulationMode',
  'numSimulations'
];

export function encodeInputsToQuery(inputs: SimulationInputs): string {
  const params = new URLSearchParams();
  KEYS.forEach((key) => {
    params.set(key, String(inputs[key]));
  });
  return params.toString();
}

export function decodeInputsFromQuery(search: string): SimulationInputs {
  const params = new URLSearchParams(search);
  const result = { ...DEFAULT_INPUTS };
  KEYS.forEach((key) => {
    const raw = params.get(key);
    if (raw === null) return;
    if (key === 'simulationMode') {
      (result[key] as SimulationInputs['simulationMode']) = raw === 'normal' ? 'normal' : 'historical';
    } else {
      (result[key] as number) = Number(raw);
    }
  });
  return result;
}
