import { RIESGO_STYLES, TONOS } from '../data/checkinData';
import type { Nivel, RiesgoKey } from '../types/checkin';
import { getNivelIcon, IconCheck } from './Icons';

export function InsigniaNivel({
  nivel,
  ganada,
  grande = false,
}: {
  nivel: Nivel;
  ganada: boolean;
  grande?: boolean;
}) {
  const Icono = getNivelIcon(nivel.n);
  const tono = TONOS[nivel.tono];

  return (
    <div
      title={nivel.insignia}
      className={`relative flex items-center justify-center rounded-full ${
        grande ? 'w-28 h-28 ring-8' : 'w-9 h-9 ring-2'
      } ${
        ganada
          ? `${tono.bg} text-white ring-white shadow-lg`
          : 'bg-slate-200 text-slate-400 ring-white'
      }`}
    >
      <Icono className={grande ? 'w-12 h-12' : 'w-4 h-4'} sw={grande ? 1.8 : 2.2} />
      {ganada && !grande && (
        <span className="absolute -bottom-1 -right-1 flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500 text-white ring-2 ring-white">
          <IconCheck className="w-2.5 h-2.5" sw={3.5} />
        </span>
      )}
    </div>
  );
}

export function Semaforo({ riesgo }: { riesgo: RiesgoKey }) {
  const luces: { k: RiesgoKey; on: string }[] = [
    { k: 'alto', on: 'bg-rose-500 shadow-lg shadow-rose-400/60' },
    { k: 'moderado', on: 'bg-amber-400 shadow-lg shadow-amber-300/60' },
    { k: 'bajo', on: 'bg-emerald-500 shadow-lg shadow-emerald-400/60' },
  ];

  return (
    <div
      className="flex flex-col items-center gap-1.5 rounded-2xl bg-slate-800 p-2"
      role="img"
      aria-label={RIESGO_STYLES[riesgo].label}
    >
      {luces.map((luz) => (
        <span
          key={luz.k}
          className={`block w-5 h-5 rounded-full ${
            riesgo === luz.k ? luz.on : 'bg-slate-600'
          }`}
        />
      ))}
    </div>
  );
}
