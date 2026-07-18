import { useState } from 'react';

export default function Methodology() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-ink-100 dark:border-ink-800 pt-4 mt-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="text-[12px] font-mono uppercase tracking-wide text-ink-400 hover:text-ink-800 dark:hover:text-ink-50 transition-colors"
      >
        {open ? '− Hide methodology' : '+ How this is calculated'}
      </button>
      {open && (
        <div className="mt-4 text-[13px] leading-relaxed text-ink-600 dark:text-ink-100 space-y-3 max-w-2xl">
          <p>
            <strong className="text-ink-900 dark:text-ink-50">Buyer side:</strong> down payment and closing costs
            are paid up front. Monthly cost = mortgage principal &amp; interest (standard amortization formula) +
            property tax + maintenance + insurance. Home value compounds annually by a sampled appreciation rate.
            Net worth = home value − remaining mortgage balance − estimated selling costs.
          </p>
          <p>
            <strong className="text-ink-900 dark:text-ink-50">Renter side:</strong> the renter invests the down
            payment and closing costs immediately. Each month, the renter invests (or draws down) the dollar
            difference between what the buyer spent and the rent paid, at the sampled market return. This is the
            standard "opportunity cost" framing used in real rent-vs-buy analysis — it isolates the actual financial
            trade-off rather than comparing raw monthly payments.
          </p>
          <p>
            <strong className="text-ink-900 dark:text-ink-50">Monte Carlo simulation:</strong> the model above is
            run thousands of times, each time drawing a new random market return, home appreciation rate, and rent
            growth rate for every year. In "Historical" mode, market returns are sampled from actual annual S&amp;P
            500 total returns (1974–2023). In "Normal distribution" mode, returns are sampled from a Gaussian using
            your chosen mean and volatility (via a Box-Muller transform). The chart shows the 10th, 50th, and 90th
            percentile outcome at each year across all runs.
          </p>
          <p>
            <strong className="text-ink-900 dark:text-ink-50">Limitations:</strong> this ignores mortgage interest
            tax deductions, refinancing, PMI, moving costs beyond one-time selling costs, and assumes rent and home
            appreciation are independent of the sampled market return (in reality they're correlated with broader
            economic conditions). Treat this as a directional decision-support tool, not financial advice.
          </p>
        </div>
      )}
    </div>
  );
}
