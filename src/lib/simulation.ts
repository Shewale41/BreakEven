import { SimulationInputs } from './finance';
import type { WorkerResponse } from '../workers/monteCarlo.worker';

export interface SimulationResult {
  percentiles: { year: number; p10: number; p50: number; p90: number }[];
  probabilityBuyingWins: number;
}

export function runSimulation(
  inputs: SimulationInputs,
  onProgress?: (progress: number) => void
): Promise<SimulationResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../workers/monteCarlo.worker.ts', import.meta.url), {
      type: 'module'
    });

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const msg = e.data;
      if (msg.type === 'progress' && onProgress) {
        onProgress(msg.progress ?? 0);
      } else if (msg.type === 'done') {
        onProgress?.(1);
        resolve({
          percentiles: msg.percentiles ?? [],
          probabilityBuyingWins: msg.probabilityBuyingWins ?? 0
        });
        worker.terminate();
      }
    };

    worker.onerror = (err) => {
      reject(err);
      worker.terminate();
    };

    worker.postMessage({ inputs });
  });
}
