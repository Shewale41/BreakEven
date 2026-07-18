import { SimulationInputs, DEFAULT_INPUTS } from './finance';

export interface Preset {
  id: string;
  label: string;
  blurb: string;
  patch: Partial<SimulationInputs>;
}

export const PRESETS: Preset[] = [
  {
    id: 'first-time',
    label: 'First-time buyer',
    blurb: 'Small down payment, starter home, long horizon.',
    patch: {
      homePrice: 320000,
      downPaymentPct: 5,
      mortgageRatePct: 6.5,
      monthlyRent: 1800,
      horizonYears: 10,
      simulationMode: 'historical'
    }
  },
  {
    id: 'high-volatility',
    label: 'Volatile market',
    blurb: 'Same numbers, but the market swings hard both ways.',
    patch: {
      ...DEFAULT_INPUTS,
      simulationMode: 'normal',
      investmentReturnPct: 7,
      investmentReturnStdPct: 24
    }
  },
  {
    id: 'aggressive-investor',
    label: 'Renter who invests hard',
    blurb: 'Higher expected returns, betting on the market over property.',
    patch: {
      simulationMode: 'normal',
      investmentReturnPct: 10,
      investmentReturnStdPct: 16,
      monthlyRent: 2000,
      horizonYears: 20
    }
  },
  {
    id: 'expensive-city',
    label: 'Expensive coastal city',
    blurb: 'High home price relative to rent — the classic bad-buy trap.',
    patch: {
      homePrice: 1100000,
      downPaymentPct: 20,
      mortgageRatePct: 6.8,
      monthlyRent: 3200,
      rentGrowthPct: 4.5,
      horizonYears: 15,
      simulationMode: 'historical'
    }
  }
];
