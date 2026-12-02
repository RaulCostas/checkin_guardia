import { NIVELES } from '../data/checkinData';
import { IconCorazon, IconFlechaDer } from './Icons';
import { InsigniaNivel } from './InsigniaNivel';

interface InterludioProps {
  nivelIdx: number;
  item9Positivo: boolean;
  onContinuar: () => void;
}

export function Interludio({
  nivelIdx,
  item9Positivo,
  onContinuar,
}: InterludioProps) {
  const nivel = NIVELES[nivelIdx];
  const esUltimo = nivelIdx === NIVELES.length - 1;

  return (
    <div className="ckg-in mx-auto max-w-xl px-4 py-10 text-center">
      <div className="ckg-pop mx-auto w-28">
        <InsigniaNivel nivel={nivel} ganada grande />
      </div>

      <p className="mt-6 text-sm font-semibold text-sky-700">
        Nivel {nivel.n} completado · ¡Insignia desbloqueada!
      </p>
      <h2 className="ckg-display mt-1 text-3xl font-extrabold text-slate-900">
        {nivel.insignia}
      </h2>

      <div className="mt-6 rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-200">
        <h3 className="ckg-display text-lg font-bold text-blue-900">
          {nivel.psico.titulo}
        </h3>
        <p className="mt-2 text-base leading-relaxed text-slate-700">
          {nivel.psico.texto}
        </p>
      </div>

      {nivelIdx === 2 && item9Positivo && (
        <div className="mt-4 rounded-3xl border border-orange-200 bg-orange-50 p-5 text-left">
          <div className="flex items-center gap-2 text-orange-900">
            <IconCorazon className="h-5 w-5" />
            <p className="font-bold">Gracias por tu honestidad</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-orange-950">
            Al final verás opciones de apoyo. Si en este momento sientes que
            podrías hacerte daño, no esperes: acude a Emergencia, llama al{' '}
            <strong>106 (SAMU)</strong> o a la{' '}
            <strong>Línea 113, opción 5</strong> (gratuita, 24 horas), y quédate
            con alguien de confianza.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onContinuar}
        autoFocus
        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-800 cursor-pointer"
      >
        {esUltimo
          ? 'Ver mis resultados'
          : `Continuar al Nivel ${nivel.n + 1}`}{' '}
        <IconFlechaDer className="h-5 w-5" />
      </button>
    </div>
  );
}
