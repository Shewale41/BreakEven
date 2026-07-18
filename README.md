# Rent vs. Buy — Monte Carlo Simulator

A client-side financial simulation engine that answers "should I rent or buy?" not with one
optimistic number, but with a **distribution of thousands of possible futures** — because market
returns, home appreciation, and rent inflation are uncertain, and pretending otherwise is how
naive calculators mislead people.

**[Live demo →](#)** _(https://breakeven-tan.vercel.app/)_

![screenshot placeholder](
 
 ![alt text](./screenshots/image.png)
 
 ![alt text](./screenshots/image-1.png)

 ![alt text](./screenshots/image-2.png)
)

## The problem

Every "rent vs buy" calculator online plots a single deterministic line based on one assumed
market return. That's not how markets work. This tool instead runs a **Monte Carlo simulation**
— thousands of randomized scenarios — and shows the full range of likely outcomes as a
percentile fan chart, the same visual language used in real financial forecasting.

## How it works

- **Amortization engine** — standard fixed-rate mortgage math (principal & interest, remaining
  balance at any point in the loan) computed from scratch, no financial library.
- **Opportunity-cost framing** — the renter's side of the comparison invests the down payment
  and any monthly cost difference at the sampled market return, which is the standard way
  real analysts frame this trade-off (not just "rent vs. mortgage payment").
- **Two sampling modes**:
  - *Historical bootstrap* — draws from actual annual S&P 500 total returns (1974–2023),
    shipped as a static dataset, no API required.
  - *Normal distribution* — samples from a Gaussian via a hand-implemented Box-Muller
    transform, using your chosen mean/volatility.
- **Web Worker** — all 1,000–10,000+ simulation runs execute off the main thread, so the UI
  and sliders stay responsive at 60fps even while the model recomputes live.
- **Shareable scenarios** — every input is encoded into the URL query string, so you can send
  someone a link to your exact scenario with zero backend.
- **CSV export** and **dark mode**, because a real tool has those.

Everything computes **entirely in the browser**. No backend, no database, no API keys, no AI —
just math and a Web Worker.

## Tech stack

- React + TypeScript + Vite
- Tailwind CSS
- Recharts (fan chart / percentile bands)
- Native Web Worker API (no libraries)

## Running locally

```bash
npm install
npm run dev
```

## Known limitations

This is a decision-support tool, not financial advice. It does not model mortgage interest tax
deductions, PMI, refinancing, or the real-world correlation between home appreciation, rent
growth, and market returns (here sampled independently for simplicity). See the in-app
"How this is calculated" section for the full list of assumptions.

## What I'll build next a promise to me only :)

- Server-side historical dataset refresh (currently a static snapshot)
- Job-offer comparison mode (same simulation engine, different inputs)
- Sensitivity analysis: which single input moves the verdict the most
