import { motion } from 'framer-motion';
import { formatCurrency } from '../lib/finance';
import CountUp from './CountUp';

interface Props {
  probabilityBuyingWins: number | null;
  medianOutcomeFinalYear: number | null;
  breakEvenYear: number | null;
  horizonYears: number;
  isRunning: boolean;
  progress: number;
}

export default function VerdictPanel({
  probabilityBuyingWins,
  medianOutcomeFinalYear,
  breakEvenYear,
  horizonYears,
  isRunning,
  progress
}: Props) {
  if (isRunning) {
    return (
      <div className="rounded-xl border border-ink-100 dark:border-ink-800 p-6">
        <p className="text-[12px] font-mono text-ink-400 mb-2">Running {`${Math.round(progress * 100)}%`}…</p>
        <div className="h-1.5 w-full bg-ink-100 dark:bg-ink-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-moss-500"
            animate={{ width: `${Math.round(progress * 100)}%` }}
            transition={{ duration: 0.15 }}
          />
        </div>
      </div>
    );
  }

  if (probabilityBuyingWins === null) return null;

  const pct = Math.round(probabilityBuyingWins * 100);
  const buyingFavored = pct >= 50;
  const displayPct = buyingFavored ? pct : 100 - pct;

  return (
    <motion.div
      key={`${pct}-${horizonYears}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-xl border border-ink-100 dark:border-ink-800 p-6"
    >
      <p className="text-[11px] uppercase tracking-[0.14em] font-mono text-ink-400 mb-2">
        Verdict after {horizonYears} years
      </p>
      <p className="font-display text-[28px] leading-snug text-ink-900 dark:text-ink-50">
        {buyingFavored ? 'Buying' : 'Renting'} wins in{' '}
        <span className={buyingFavored ? 'text-gold-500' : 'text-moss-500'}>
          <CountUp value={displayPct} format={(v) => `${Math.round(v)}%`} />
        </span>{' '}
        of simulated scenarios.
      </p>
      <div className="grid grid-cols-2 gap-4 mt-5 text-[13px]">
        <div>
          <p className="text-ink-400 font-mono text-[11px] uppercase tracking-wide">Median net worth delta</p>
          <p className="font-mono tabular text-[16px] mt-0.5">
            {medianOutcomeFinalYear !== null ? (
              <CountUp value={medianOutcomeFinalYear} format={formatCurrency} />
            ) : (
              '—'
            )}
          </p>
        </div>
        <div>
          <p className="text-ink-400 font-mono text-[11px] uppercase tracking-wide">Break-even year</p>
          <p className="font-mono tabular text-[16px] mt-0.5">
            {breakEvenYear !== null ? `Year ${breakEvenYear}` : 'Beyond horizon'}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
