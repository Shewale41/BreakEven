import { motion } from 'framer-motion';
import { PRESETS } from '../lib/presets';
import { SimulationInputs } from '../lib/finance';

interface Props {
  onSelect: (patch: Partial<SimulationInputs>) => void;
  activeId: string | null;
}

export default function PresetScenarios({ onSelect, activeId }: Props) {
  return (
    <div>
      <h3 className="text-[11px] uppercase tracking-[0.14em] text-ink-400 font-mono mb-3">Quick scenarios</h3>
      <div className="grid grid-cols-2 gap-2">
        {PRESETS.map((preset) => (
          <motion.button
            key={preset.id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(preset.patch)}
            className={`text-left rounded-lg border px-3 py-2.5 transition-colors ${
              activeId === preset.id
                ? 'border-gold-500 bg-gold-300/10'
                : 'border-ink-100 dark:border-ink-800 hover:border-ink-400'
            }`}
          >
            <p className="text-[12px] font-body text-ink-900 dark:text-ink-50 leading-tight">{preset.label}</p>
            <p className="text-[10.5px] text-ink-400 mt-0.5 leading-snug">{preset.blurb}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
