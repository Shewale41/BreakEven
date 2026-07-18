import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Hero from './components/Hero';
import InputPanel from './components/InputPanel';
import FanChart from './components/FanChart';
import VerdictPanel from './components/VerdictPanel';
import Methodology from './components/Methodology';
import PresetScenarios from './components/PresetScenarios';
import TornadoChart from './components/TornadoChart';
import { DEFAULT_INPUTS, SimulationInputs } from './lib/finance';
import { runSimulation, SimulationResult } from './lib/simulation';
import { decodeInputsFromQuery, encodeInputsToQuery } from './lib/urlState';
import { computeSensitivity } from './lib/sensitivity';
import { PRESETS } from './lib/presets';

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

export default function App() {
  const [page, setPage] = useState<'hero' | 'app'>(() =>
    typeof window !== 'undefined' && window.location.search ? 'app' : 'hero'
  );
  const [inputs, setInputs] = useState<SimulationInputs>(() => {
    if (typeof window !== 'undefined' && window.location.search) {
      return decodeInputsFromQuery(window.location.search);
    }
    return DEFAULT_INPUTS;
  });
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const runIdRef = useRef(0);

  const debouncedInputs = useDebouncedValue(inputs, 300);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const thisRun = ++runIdRef.current;
    setIsRunning(true);
    setProgress(0);
    runSimulation(debouncedInputs, (p) => {
      if (runIdRef.current === thisRun) setProgress(p);
    }).then((res) => {
      if (runIdRef.current === thisRun) {
        setResult(res);
        setIsRunning(false);
      }
    });
  }, [debouncedInputs]);

  const sensitivityRows = useMemo(() => computeSensitivity(debouncedInputs), [debouncedInputs]);

  function patchInputs(patch: Partial<SimulationInputs>) {
    setInputs((prev) => ({ ...prev, ...patch }));
    setActivePresetId(null);
  }

  function handlePreset(patch: Partial<SimulationInputs>) {
    const preset = PRESETS.find((p) => p.patch === patch);
    setInputs((prev) => ({ ...prev, ...patch }));
    setActivePresetId(preset?.id ?? null);
  }

  function handleShare() {
    const query = encodeInputsToQuery(inputs);
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
    window.history.replaceState(null, '', `?${query}`);
  }

  function handleExportCsv() {
    if (!result) return;
    const rows = [
      ['year', 'p10', 'p50', 'p90'],
      ...result.percentiles.map((p) => [p.year, p.p10.toFixed(0), p.p50.toFixed(0), p.p90.toFixed(0)])
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rent-vs-buy-simulation.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const finalYear = result?.percentiles[result.percentiles.length - 1];
  const breakEvenEntry = result?.percentiles.find((p) => p.p50 > 0);

  return (
    <AnimatePresence mode="wait">
      {page === 'hero' ? (
        <motion.div key="hero" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <Hero onEnter={() => setPage('app')} />
        </motion.div>
      ) : (
        <motion.div
          key="app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen bg-ink-50 dark:bg-ink-900 transition-colors"
        >
          <header className="border-b border-ink-100 dark:border-ink-800">
            <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
              <button className="text-left" onClick={() => setPage('hero')}>
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-gold-500">
                  Monte Carlo Simulator
                </p>
                <h1 className="font-display text-[22px] md:text-[28px] text-ink-900 dark:text-ink-50 -mt-0.5">
                  Rent vs. Buy, under uncertainty
                </h1>
              </button>
              <button
                onClick={() => setDarkMode((d) => !d)}
                className="text-[12px] font-mono border border-ink-100 dark:border-ink-800 rounded-md px-3 py-1.5 text-ink-600 dark:text-ink-100 hover:border-ink-400 transition-colors"
              >
                {darkMode ? 'Light' : 'Dark'}
              </button>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10">
            <motion.aside
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-8"
            >
              <PresetScenarios onSelect={handlePreset} activeId={activePresetId} />
              <InputPanel inputs={inputs} onChange={patchInputs} />
            </motion.aside>

            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
              <div className="flex items-center justify-between mb-4">
                <p className="text-[13px] text-ink-600 dark:text-ink-100">
                  {inputs.numSimulations.toLocaleString()} simulated paths &middot; {inputs.simulationMode} sampling
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleExportCsv}
                    disabled={!result}
                    className="text-[12px] font-mono border border-ink-100 dark:border-ink-800 rounded-md px-3 py-1.5 text-ink-600 dark:text-ink-100 hover:border-ink-400 transition-colors disabled:opacity-40"
                  >
                    Export CSV
                  </button>
                  <button
                    onClick={handleShare}
                    className="text-[12px] font-mono border border-ink-100 dark:border-ink-800 rounded-md px-3 py-1.5 text-ink-600 dark:text-ink-100 hover:border-ink-400 transition-colors"
                  >
                    {copied ? 'Link copied!' : 'Share scenario'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-ink-100 dark:border-ink-800 p-5 mb-6">
                {result ? <FanChart data={result.percentiles} /> : <div className="h-[340px]" />}
              </div>

              <div className="mb-6">
                <VerdictPanel
                  probabilityBuyingWins={result?.probabilityBuyingWins ?? null}
                  medianOutcomeFinalYear={finalYear?.p50 ?? null}
                  breakEvenYear={breakEvenEntry?.year ?? null}
                  horizonYears={inputs.horizonYears}
                  isRunning={isRunning}
                  progress={progress}
                />
              </div>

              <div className="rounded-xl border border-ink-100 dark:border-ink-800 p-5">
                <h3 className="text-[11px] uppercase tracking-[0.14em] text-ink-400 font-mono mb-2">
                  What moves the verdict most
                </h3>
                <TornadoChart rows={sensitivityRows} />
              </div>

              <Methodology />
            </motion.section>
          </main>

          <footer className="max-w-6xl mx-auto px-6 py-10 text-[11px] font-mono text-ink-400">
            All computation runs locally in your browser via a Web Worker. No data leaves your device. Not
            financial advice.
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
