import { useEffect, useRef, useState } from 'react';
import { IconViento } from './Icons';

type FaseRespiracion = 'in1' | 'in2' | 'out' | 'fin' | null;

const FASES: Record<'in1' | 'in2' | 'out', { txt: string; s: number; ms: number }> = {
  in1: { txt: 'Inhala por la nariz…', s: 1.25, ms: 2200 },
  in2: { txt: '…un sorbo más de aire', s: 1.45, ms: 1000 },
  out: { txt: 'Exhala lento por la boca', s: 0.8, ms: 6000 },
};

export function SuspiroFisiologico() {
  const [fase, setFase] = useState<FaseRespiracion>(null);
  const [ciclo, setCiclo] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const iniciar = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    let acumulado = 0;

    for (let c = 1; c <= 3; c++) {
      (['in1', 'in2', 'out'] as const).forEach((f) => {
        const delay = acumulado;
        timersRef.current.push(
          window.setTimeout(() => {
            setFase(f);
            setCiclo(c);
          }, delay),
        );
        acumulado += FASES[f].ms;
      });
    }
    timersRef.current.push(window.setTimeout(() => setFase('fin'), acumulado));
  };

  const activa = fase && fase !== 'fin' ? FASES[fase] : null;

  return (
    <div className="flex flex-col items-center gap-5 rounded-3xl bg-gradient-to-br from-blue-950 to-blue-800 p-6 text-white sm:flex-row sm:p-8">
      <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
        <div className="absolute inset-4 rounded-full border-2 border-dashed border-cyan-300/40" />
        <div
          className="ckg-breath h-24 w-24 rounded-full bg-cyan-400/80 shadow-2xl shadow-cyan-400/40"
          style={{
            transform: `scale(${activa ? activa.s : 1})`,
            transitionDuration: `${activa ? activa.ms : 400}ms`,
          }}
        />
      </div>

      <div className="text-center sm:text-left">
        <div className="flex items-center justify-center gap-2 text-cyan-200 sm:justify-start">
          <IconViento className="h-5 w-5" />
          <p className="text-sm font-semibold">Pruébalo ahora · 30 segundos</p>
        </div>
        <h3 className="ckg-display mt-1 text-2xl font-bold">
          Suspiro fisiológico
        </h3>
        <p
          className="mt-2 min-h-12 text-base text-white/90"
          aria-live="polite"
        >
          {fase === null &&
            'Dos inhalaciones por la nariz y una exhalación larga. Tres ciclos bastan para bajar la activación.'}
          {activa && (
            <>
              <strong className="text-cyan-200">Ciclo {ciclo}/3 · </strong>
              {activa.txt}
            </>
          )}
          {fase === 'fin' &&
            'Bien hecho. Puedes repetirlo entre pacientes o antes de dar una mala noticia.'}
        </p>
        <button
          type="button"
          onClick={iniciar}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-base font-semibold text-blue-900 transition hover:bg-cyan-50 cursor-pointer"
        >
          {fase === null ? 'Empezar' : 'Repetir'}
        </button>
      </div>
    </div>
  );
}
