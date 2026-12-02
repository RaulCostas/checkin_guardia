import { useEffect } from 'react';
import { NIVELES, PREGUNTAS, TONOS } from '../data/checkinData';
import type { RespuestasMap } from '../types/checkin';
import { getNivelIcon, IconCheck, IconFlechaIzq } from './Icons';

interface PreguntaCardProps {
  idx: number;
  respuestas: RespuestasMap;
  onResponder: (valor: number) => void;
  onAtras: () => void;
}

export function PreguntaCard({
  idx,
  respuestas,
  onResponder,
  onAtras,
}: PreguntaCardProps) {
  const pregunta = PREGUNTAS[idx];
  const nivel = NIVELES[pregunta.l];
  const tono = TONOS[nivel.tono];
  const Icono = getNivelIcon(nivel.n);
  const valorActual = respuestas[pregunta.id];
  const consigna = pregunta.consigna || nivel.consigna;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /INPUT|SELECT|TEXTAREA/.test(target.tagName)) return;
      const num = Number(e.key);
      if (num >= 1 && num <= pregunta.opciones.length) {
        onResponder(pregunta.opciones[num - 1].v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pregunta, onResponder]);

  return (
    <div key={pregunta.id} className="ckg-in mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <div
        className={`rounded-3xl border bg-white p-5 shadow-sm sm:p-8 ${tono.border}`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white ${tono.bg}`}
          >
            <Icono className="h-6 w-6" />
          </div>
          <div>
            <p className={`text-xs font-bold ${tono.text}`}>
              Nivel {nivel.n} de 5 · {nivel.escala}
            </p>
            <h2 className="ckg-display text-xl font-bold text-slate-900 sm:text-2xl">
              {nivel.titulo}
            </h2>
          </div>
        </div>

        <p className="mt-6 text-sm font-medium text-slate-500">{consigna}</p>
        {nivel.ayuda && pregunta.id !== 'SUST_1' && (
          <p
            className={`mt-2 rounded-xl px-3 py-2 text-xs text-slate-600 ${tono.soft}`}
          >
            {nivel.ayuda}
          </p>
        )}

        <h3 className="ckg-display mt-3 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
          {pregunta.texto}
        </h3>
        {pregunta.nota && (
          <p className="mt-2 text-sm text-slate-500">{pregunta.nota}</p>
        )}

        <div
          className="mt-6 grid gap-2.5"
          role="radiogroup"
          aria-label={pregunta.texto}
        >
          {pregunta.opciones.map((op, i) => {
            const seleccionada = valorActual === op.v;
            return (
              <button
                key={op.v}
                type="button"
                role="radio"
                aria-checked={seleccionada}
                onClick={() => onResponder(op.v)}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-base font-medium transition cursor-pointer ${
                  seleccionada
                    ? `${tono.bg} border-transparent text-white shadow-md`
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                    seleccionada
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {i + 1}
                </span>
                <span className="flex-1">{op.t}</span>
                {seleccionada && <IconCheck className="h-5 w-5" sw={3} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onAtras}
          disabled={idx === 0}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
            idx === 0
              ? 'invisible'
              : 'text-blue-700 hover:bg-blue-50 cursor-pointer'
          }`}
        >
          <IconFlechaIzq className="h-4 w-4" /> Anterior
        </button>
        <p className="hidden text-xs text-slate-400 sm:block">
          Atajo: teclas 1–{pregunta.opciones.length}
        </p>
      </div>
    </div>
  );
}
