# Project Info Doc — BreakEven Rent vs. Buy Monte Carlo Simulator

_Internal reference doc: what this project is, how it's built, and why. Use this to prep for
interview questions about it — everything here is something you should be able to explain without
notes._

---

## 1. One-line description

A 100% client-side financial decision-support tool that answers "should I rent or buy?" using a
Monte Carlo simulation — thousands of randomized market scenarios — instead of the single
deterministic projection every other online calculator uses.

## 2. The problem it solves

Every existing rent-vs-buy calculator plots one line based on one assumed market return, one
assumed rent growth rate, one assumed home appreciation rate. That's a false sense of precision —
markets are volatile, and treating a 7% return as guaranteed is misleading. This tool instead runs
the comparison thousands of times with randomized inputs sampled from real historical data, and
shows the full range of plausible outcomes as a percentile "fan chart" — the same visual language
used in real quantitative finance and weather forecasting.

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | React 18 + TypeScript | Type safety across a math-heavy codebase; strict mode enabled |
| Build tool | Vite | Fast dev server, native Web Worker bundling support |
| Styling | Tailwind CSS | Utility-first, fast iteration, small final CSS payload |
| Animation | Framer Motion | Page transitions, entrance animation, count-up numbers |
| Charts | Recharts | Fan chart (percentile bands) and tornado/sensitivity chart |
| Concurrency | Native Web Worker API | Runs 1,000–10,000 simulation iterations off the main thread |
| Hosting | Static (Vercel/Netlify) | No backend needed — everything computes in-browser |
| Backend | **None** | By design — zero API keys, zero server costs, zero data leaves the device |
| AI/ML | **None** | By design — this project's whole point is to demonstrate non-AI engineering depth |

## 4. Architecture overview

```
src/
├── lib/
│   ├── finance.ts          # Core deterministic math: mortgage amortization,
│   │                        # remaining balance, the single-path rent-vs-buy model
│   ├── historicalReturns.ts # Static dataset: real S&P 500 annual returns (1974–2023),
│   │                        # rent inflation & home appreciation historical means
│   ├── simulation.ts        # Spawns the Web Worker, exposes a promise-based API
│   │                        # with a progress callback
│   ├── sensitivity.ts       # Fast deterministic "what moves the verdict most"
│   │                        # analysis (tornado chart data)
│   ├── presets.ts           # One-click demo scenarios
│   └── urlState.ts          # Encodes/decodes all inputs to URL query params
│                              (this is what makes scenarios shareable with no backend)
├── workers/
│   └── monteCarlo.worker.ts # Runs N simulations, each sampling a random return/appreciation/
│                              rent-growth path per year, off the main thread
├── components/
│   ├── Hero.tsx              # Landing screen with animated custom SVG illustration
│   ├── InputPanel.tsx         # All slider/input controls
│   ├── PresetScenarios.tsx     # Quick-scenario buttons
│   ├── FanChart.tsx            # Percentile band visualization (10th/50th/90th)
│   ├── TornadoChart.tsx         # Sensitivity analysis chart
│   ├── VerdictPanel.tsx          # Live-updating summary with count-up animated numbers
│   ├── CountUp.tsx                # Reusable number count-up animation (requestAnimationFrame)
│   └── Methodology.tsx             # Collapsible section explaining every assumption/formula
├── App.tsx                    # Wires everything together; owns state, debouncing, page routing
└── main.tsx                    # React entry point
```

## 5. Core algorithms (be ready to explain these in depth)

### 5.1 Mortgage amortization
Standard fixed-rate formula:

```
M = P × [ r(1+r)^n ] / [ (1+r)^n − 1 ]
```
Where `P` = loan principal, `r` = monthly interest rate, `n` = number of monthly payments.
`remainingMortgageBalance()` derives the outstanding balance at any point in the loan using the
closed-form amortization balance formula (not a simulated month-by-month loop, for performance).

**Validated:** $360,000 loan @ 6.5% / 30yr → $2,275.44/month, matches known reference values.

### 5.2 The rent-vs-buy comparison (opportunity-cost framing)
This is the part most calculators oversimplify. The model:
- **Buyer** pays down payment + closing costs up front, then monthly principal & interest + property
  tax + maintenance + insurance. Net worth = home value − remaining mortgage − selling costs.
- **Renter** invests the same up-front amount (down payment + closing costs) immediately, and every
  month invests (or draws down) the *dollar difference* between what the buyer spent and what rent
  cost. This isolates the real financial trade-off instead of just comparing raw monthly payments —
  it's the standard framing used in real financial-planning analysis.

### 5.3 Monte Carlo simulation
For each of N (default 3,000) simulated runs:
- Draw a random investment return, home appreciation rate, and rent growth rate **for every year**
  of the horizon (not one fixed rate for the whole period — this matters, since real returns vary
  year to year).
- Two sampling modes:
  - **Historical bootstrap** — literally samples random years from real S&P 500 annual returns
    (1974–2023), shipped as a static array, no API call.
  - **Normal distribution** — samples from a Gaussian using a hand-implemented **Box-Muller
    transform** (no stats library), using the user's chosen mean/volatility.
- Run the deterministic model above with that year's sampled path.
- Collect the final net-worth-delta from every run, per year, and compute the 10th/50th/90th
  percentile at each year → this is what the fan chart plots.

### 5.4 Sensitivity / tornado analysis
Runs a **fast deterministic** (non-Monte Carlo) version of the model once per input, perturbing
one variable at a time by a fixed percentage (e.g. mortgage rate ±25%) while holding everything
else constant, to measure how much that single variable swings the final outcome. Sorted by
impact magnitude. This is intentionally *not* run through the full Monte Carlo path — it uses the
mean/expected return only, because it needs to run ~7 times instantly on every slider change, not
thousands of times.

## 6. Performance decisions

- **Web Worker for the Monte Carlo loop**: 3,000+ simulation runs × up to 30 years × 12 months of
  compounding is real CPU work. Running it on the main thread would freeze the sliders and page
  scroll during computation. The worker keeps the UI thread free.
- **Debounced input changes** (300ms): prevents re-triggering a full simulation on every single
  pixel of slider drag; only runs once the user pauses.
- **Closed-form amortization balance formula** instead of simulating month-by-month in a loop,
  which would be slower at scale.
- **Sensitivity analysis runs on the main thread deliberately** — it's cheap (a handful of
  single-path runs, not thousands), so spinning up a worker for it would add latency, not remove it.

## 7. Features list

- Rent vs. buy net-worth comparison over a configurable time horizon
- Monte Carlo simulation (configurable run count) via Web Worker, non-blocking UI
- Two simulation modes: historical bootstrap vs. normal distribution
- Percentile fan chart (10th/50th/90th) with animated draw-in
- Tornado/sensitivity chart showing which input matters most
- One-click preset scenarios for fast demoing
- Shareable scenario URLs (all inputs encoded in query params, no backend)
- CSV export of simulation results
- Animated hero landing page with custom SVG illustration
- Count-up animated verdict numbers
- Dark mode
- Collapsible "how this is calculated" methodology section (full transparency on assumptions)
- Fully responsive, keyboard-operable inputs

## 8. What this project deliberately does NOT use

- No backend / server / database
- No AI or LLM APIs — 100% deterministic math and statistical sampling
- No paid APIs or services — the historical returns dataset is static and ships with the app
- No authentication — nothing to persist per-user

This was a deliberate choice: the project exists specifically to demonstrate frontend engineering
depth (performance, algorithms, state management, data viz) without leaning on AI or a backend to
do the thinking.

## 9. Known limitations (say these proactively in an interview — it shows judgment, not weakness)

- Does not model mortgage interest tax deductions, PMI, or refinancing
- Home appreciation, rent growth, and market returns are sampled independently; in reality they're
  correlated with broader macroeconomic conditions
- Historical bootstrap mode is limited to ~50 years of U.S. S&P 500 data — not a global or
  multi-asset model
- Not intended as financial advice — framed throughout the app as a decision-support/education tool

## 10. Possible future work (if asked "what would you add next")

- Unit test suite (Vitest) for the finance/simulation logic, with a published coverage number
- Code-splitting (`React.lazy`) to reduce the current bundle size warning during production build
- A second "mode" reusing the same simulation engine for job-offer comparison
- Measured before/after performance trace showing the main-thread block avoided by the Web Worker

## 11. Elevator pitch (say this out loud, time yourself, aim for ~30 seconds)

"I built a Monte Carlo simulator that compares renting vs. buying a home — but instead of showing
one optimistic number like every other calculator, it runs thousands of randomized market
scenarios using real historical S&P 500 data, and shows the full range of outcomes as a percentile
chart. All of it runs client-side, including the simulation loop, which I moved into a Web Worker
so the UI stays responsive while it computes. There's no backend and no AI — it's pure math and
browser performance engineering."
