import { NIVELES, TOTAL_PREGUNTAS } from '../data/checkinData';
import { pad2 } from '../utils/scoring';
import { IconReloj } from './Icons';
import { InsigniaNivel } from './InsigniaNivel';

interface BarraProgresoProps {
  respondidas: number;
  nivelActual: number;
  completados: Record<number, boolean>;
  segundos: number;
}

export function BarraProgreso({
  respondidas,
  nivelActual,
  completados,
  segundos,
}: BarraProgresoProps) {
  const pct = Math.round((respondidas / TOTAL_PREGUNTAS) * 100);

  return (
    <div className="sticky top-0 z-20 bg-blue-950 text-white shadow-lg">
      <div className="mx-auto max-w-3xl px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div
            className="flex items-center gap-1.5 sm:gap-2"
            aria-label="Insignias"
          >
            {NIVELES.map((nivel, idx) => (
              <div
                key={nivel.n}
                className={
                  idx === nivelActual && !completados[idx]
                    ? 'rounded-full ring-2 ring-cyan-300 ring-offset-2 ring-offset-blue-950'
                    : ''
                }
              >
                <InsigniaNivel nivel={nivel} ganada={!!completados[idx]} />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-sm tabular-nums text-cyan-200">
            <IconReloj className="h-4 w-4" />
            {Math.floor(segundos / 60)}:{pad2(segundos % 60)}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <div
            className="relative h-4 flex-1 rounded-md border-2 border-white/70 p-0.5"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL_PREGUNTAS}
            aria-valuenow={respondidas}
            aria-label="Progreso"
          >
            <div
              className="ckg-charge h-full rounded-sm bg-cyan-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div
            className="h-2 w-1 rounded-r bg-white/70"
            aria-hidden="true"
          />
          <span className="shrink-0 whitespace-nowrap text-right text-xs font-semibold tabular-nums text-white/90">
            {respondidas}/{TOTAL_PREGUNTAS} · {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}
