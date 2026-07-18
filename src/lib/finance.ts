export interface SimulationInputs {
  homePrice: number;
  downPaymentPct: number; // 0-100
  mortgageRatePct: number; // annual, e.g. 6.5
  mortgageTermYears: number; // 15 or 30
  propertyTaxPct: number; // annual % of home value
  maintenancePct: number; // annual % of home value
  homeInsuranceAnnual: number;
  monthlyRent: number;
  rentGrowthPct: number; // annual %
  investmentReturnPct: number; // annual % (used for normal-distribution mode mean)
  investmentReturnStdPct: number; // annual % std dev
  horizonYears: number;
  closingCostPct: number; // one-time, % of home price
  sellingCostPct: number; // one-time at end, % of sale value
  simulationMode: 'historical' | 'normal';
  numSimulations: number;
}

export const DEFAULT_INPUTS: SimulationInputs = {
  homePrice: 450000,
  downPaymentPct: 20,
  mortgageRatePct: 6.5,
  mortgageTermYears: 30,
  propertyTaxPct: 1.1,
  maintenancePct: 1.0,
  homeInsuranceAnnual: 1800,
  monthlyRent: 2200,
  rentGrowthPct: 3.7,
  investmentReturnPct: 7,
  investmentReturnStdPct: 15,
  horizonYears: 15,
  closingCostPct: 2.5,
  sellingCostPct: 6,
  simulationMode: 'historical',
  numSimulations: 3000
};

/** Standard fixed-rate mortgage monthly payment (principal + interest only). */
export function monthlyMortgagePayment(principal: number, annualRatePct: number, termYears: number): number {
  const r = annualRatePct / 100 / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

/** Remaining mortgage balance after `monthsElapsed` payments. */
export function remainingMortgageBalance(
  principal: number,
  annualRatePct: number,
  termYears: number,
  monthsElapsed: number
): number {
  const r = annualRatePct / 100 / 12;
  const n = termYears * 12;
  const payment = monthlyMortgagePayment(principal, annualRatePct, termYears);
  if (r === 0) return Math.max(0, principal - payment * monthsElapsed);
  const balance =
    principal * Math.pow(1 + r, monthsElapsed) -
    payment * ((Math.pow(1 + r, monthsElapsed) - 1) / r);
  return Math.max(0, balance);
}

/**
 * One full deterministic path (single scenario) of the Rent vs Buy comparison,
 * returning the net worth delta (Buy net worth - Rent net worth) at each year.
 * Used both as the "expected case" line and as the building block the Monte Carlo
 * simulation repeats thousands of times with randomized annual returns.
 */
export function simulatePath(
  inputs: SimulationInputs,
  annualInvestmentReturns: number[], // one entry per year, length >= horizonYears
  annualHomeAppreciation: number[],
  annualRentGrowth: number[]
): number[] {
  const {
    homePrice,
    downPaymentPct,
    mortgageRatePct,
    mortgageTermYears,
    propertyTaxPct,
    maintenancePct,
    homeInsuranceAnnual,
    monthlyRent: initialMonthlyRent,
    closingCostPct,
    sellingCostPct,
    horizonYears
  } = inputs;

  const downPayment = homePrice * (downPaymentPct / 100);
  const loanPrincipal = homePrice - downPayment;
  const closingCosts = homePrice * (closingCostPct / 100);
  const monthlyPI = monthlyMortgagePayment(loanPrincipal, mortgageRatePct, mortgageTermYears);

  // Buyer's opportunity-cost baseline: what the down payment + closing costs
  // would have grown to if invested instead. Renter invests this same amount up front.
  let renterPortfolio = downPayment + closingCosts;
  let homeValue = homePrice;
  let monthlyRent = initialMonthlyRent;

  const netWorthDeltaByYear: number[] = [];

  for (let year = 0; year < horizonYears; year++) {
    const homeAppreciation = annualHomeAppreciation[year] ?? 0.038;
    const investmentReturn = annualInvestmentReturns[year] ?? 0.07;
    const rentGrowth = annualRentGrowth[year] ?? 0.037;

    // --- Buyer side, this year ---
    const monthsElapsedStart = year * 12;
    const annualPropertyTax = homeValue * (propertyTaxPct / 100);
    const annualMaintenance = homeValue * (maintenancePct / 100);
    const annualPI = monthlyPI * 12;
    const buyerAnnualCost = annualPI + annualPropertyTax + annualMaintenance + homeInsuranceAnnual;

    // --- Renter side, this year: pays rent, invests whatever the buyer
    // spent beyond what renting would have cost (or vice versa) ---
    const renterAnnualCost = monthlyRent * 12;
    const monthlyCostDelta = (buyerAnnualCost - renterAnnualCost) / 12;

    // Renter invests the monthly difference (if buying costs more, renter invests
    // the surplus; if renting costs more, renter draws down / this goes negative
    // and is modeled as the renter contributing less to their portfolio that year).
    for (let m = 0; m < 12; m++) {
      renterPortfolio = renterPortfolio * (1 + investmentReturn / 12) + monthlyCostDelta;
    }

    homeValue = homeValue * (1 + homeAppreciation);
    monthlyRent = monthlyRent * (1 + rentGrowth);

    // --- Net worth comparison at end of this year ---
    const mortgageBalance = remainingMortgageBalance(
      loanPrincipal,
      mortgageRatePct,
      mortgageTermYears,
      monthsElapsedStart + 12
    );
    const sellingCosts = homeValue * (sellingCostPct / 100);
    const buyerNetWorth = homeValue - mortgageBalance - sellingCosts;
    const renterNetWorth = renterPortfolio;

    netWorthDeltaByYear.push(buyerNetWorth - renterNetWorth);
  }

  return netWorthDeltaByYear;
}

export function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1000).toFixed(0)}k`;
  return `${sign}$${abs.toFixed(0)}`;
}
