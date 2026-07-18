import { SimulationInputs } from '../lib/finance';

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (v: number) => void;
  accent?: 'moss' | 'gold';
}

function SliderField({ label, value, min, max, step, suffix = '', onChange, accent = 'moss' }: SliderFieldProps) {
  const accentClass = accent === 'moss' ? 'accent-moss-500' : 'accent-gold-500';
  return (
    <div className="mb-5">
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="text-[13px] text-ink-600 dark:text-ink-100 font-body">{label}</label>
        <span className="text-[13px] font-mono tabular text-ink-800 dark:text-ink-50">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full bg-ink-100 dark:bg-ink-800 ${accentClass}`}
      />
    </div>
  );
}

interface Props {
  inputs: SimulationInputs;
  onChange: (patch: Partial<SimulationInputs>) => void;
}

export default function InputPanel({ inputs, onChange }: Props) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-[11px] uppercase tracking-[0.14em] text-gold-500 font-mono mb-3">
          The Property
        </h3>
        <SliderField
          label="Home price"
          value={inputs.homePrice}
          min={100000}
          max={2000000}
          step={10000}
          suffix=""
          onChange={(v) => onChange({ homePrice: v })}
          accent="gold"
        />
        <SliderField
          label="Down payment"
          value={inputs.downPaymentPct}
          min={0}
          max={50}
          step={1}
          suffix="%"
          onChange={(v) => onChange({ downPaymentPct: v })}
          accent="gold"
        />
        <SliderField
          label="Mortgage rate"
          value={inputs.mortgageRatePct}
          min={2}
          max={10}
          step={0.1}
          suffix="%"
          onChange={(v) => onChange({ mortgageRatePct: v })}
          accent="gold"
        />
        <SliderField
          label="Property tax"
          value={inputs.propertyTaxPct}
          min={0}
          max={3}
          step={0.05}
          suffix="%/yr"
          onChange={(v) => onChange({ propertyTaxPct: v })}
          accent="gold"
        />
        <SliderField
          label="Maintenance"
          value={inputs.maintenancePct}
          min={0}
          max={3}
          step={0.05}
          suffix="%/yr"
          onChange={(v) => onChange({ maintenancePct: v })}
          accent="gold"
        />
      </section>

      <section>
        <h3 className="text-[11px] uppercase tracking-[0.14em] text-moss-500 font-mono mb-3">
          The Alternative
        </h3>
        <SliderField
          label="Comparable rent"
          value={inputs.monthlyRent}
          min={500}
          max={8000}
          step={50}
          suffix="/mo"
          onChange={(v) => onChange({ monthlyRent: v })}
        />
        <SliderField
          label="Rent growth"
          value={inputs.rentGrowthPct}
          min={0}
          max={8}
          step={0.1}
          suffix="%/yr"
          onChange={(v) => onChange({ rentGrowthPct: v })}
        />
      </section>

      <section>
        <h3 className="text-[11px] uppercase tracking-[0.14em] text-ink-400 font-mono mb-3">
          The Simulation
        </h3>
        <SliderField
          label="Time horizon"
          value={inputs.horizonYears}
          min={3}
          max={30}
          step={1}
          suffix=" yrs"
          onChange={(v) => onChange({ horizonYears: v })}
        />
        {inputs.simulationMode === 'normal' && (
          <>
            <SliderField
              label="Expected market return"
              value={inputs.investmentReturnPct}
              min={0}
              max={15}
              step={0.5}
              suffix="%/yr"
              onChange={(v) => onChange({ investmentReturnPct: v })}
            />
            <SliderField
              label="Market volatility (std dev)"
              value={inputs.investmentReturnStdPct}
              min={2}
              max={30}
              step={1}
              suffix="%"
              onChange={(v) => onChange({ investmentReturnStdPct: v })}
            />
          </>
        )}
        <div className="flex items-center justify-between mt-2">
          <span className="text-[13px] text-ink-600 dark:text-ink-100">Simulation method</span>
          <div className="flex rounded-md overflow-hidden border border-ink-100 dark:border-ink-800 text-[12px] font-mono">
            <button
              onClick={() => onChange({ simulationMode: 'historical' })}
              className={`px-2.5 py-1 transition-colors ${
                inputs.simulationMode === 'historical'
                  ? 'bg-moss-600 text-white'
                  : 'bg-transparent text-ink-600 dark:text-ink-100'
              }`}
            >
              Historical
            </button>
            <button
              onClick={() => onChange({ simulationMode: 'normal' })}
              className={`px-2.5 py-1 transition-colors ${
                inputs.simulationMode === 'normal'
                  ? 'bg-moss-600 text-white'
                  : 'bg-transparent text-ink-600 dark:text-ink-100'
              }`}
            >
              Normal dist.
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
