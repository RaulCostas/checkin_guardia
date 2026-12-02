import { useRef, useState } from 'react';
import drJhasmanyFoto from '../assets/dr-jhasmany.jpg';
import {
  AvatarMedico,
  IconBalanza,
  IconCamara,
  IconCandado,
  IconCorazon,
  IconFlechaDer,
  IconSol,
  TrazoEcg,
} from './Icons';

interface BienvenidaProps {
  foto: string | null;
  setFoto: (foto: string | null) => void;
  onContinuar: () => void;
}

export function Bienvenida({ foto, setFoto, onContinuar }: BienvenidaProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [errorFoto, setErrorFoto] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorFoto('Elige un archivo de imagen (JPG o PNG).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorFoto('La imagen supera 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFoto(String(reader.result));
      setErrorFoto('');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="ckg-in">
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 px-5 pb-28 pt-10 text-white sm:pt-14">
        <TrazoEcg className="pointer-events-none absolute inset-x-0 bottom-10 h-24 w-full text-cyan-300/40" />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-cyan-200">
            Hospital Nacional PNP “Luis N. Sáenz” · Residentado Médico
          </p>
          <h1 className="ckg-display mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
            Check-in de Guardia
          </h1>
          <p className="ckg-display mt-2 text-xl font-semibold text-cyan-300 sm:text-2xl">
            3 minutos por tu bienestar
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
            {['15 preguntas', 'Menos de 3 minutos', 'Confidencial'].map(
              (chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20"
                >
                  {chip}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-20 max-w-3xl px-4">
        <article className="relative rounded-3xl bg-white px-5 pb-7 pt-4 shadow-xl ring-1 ring-slate-200 sm:px-10">
          <div
            className="mx-auto h-2 w-16 rounded-full bg-slate-200"
            aria-hidden="true"
          />
          <p className="mt-3 text-center text-xs font-semibold text-slate-500">
            Conoce al creador y el propósito del test
          </p>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="flex shrink-0 flex-col items-center gap-2">
              <div className="relative">
                <div className="h-36 w-36 overflow-hidden rounded-full bg-blue-100 shadow-lg ring-4 ring-sky-100 sm:h-40 sm:w-40">
                  {foto ? (
                    <img
                      src={foto}
                      alt="Foto del Dr. Jhasmany Ricardo Ojeda Cardona"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <AvatarMedico />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full bg-blue-700 text-white shadow-md ring-4 ring-white transition hover:bg-blue-800"
                  aria-label="Cargar o cambiar foto del creador"
                >
                  <IconCamara className="h-5 w-5" />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              <div className="flex gap-3 text-xs">
                <button
                  type="button"
                  className="font-medium text-blue-700 underline-offset-2 hover:underline"
                  onClick={() => fileRef.current?.click()}
                >
                  Cargar foto
                </button>
                {foto !== drJhasmanyFoto && (
                  <button
                    type="button"
                    className="font-medium text-slate-500 hover:underline"
                    onClick={() => setFoto(drJhasmanyFoto)}
                  >
                    Restaurar
                  </button>
                )}
                {foto && (
                  <button
                    type="button"
                    className="font-medium text-slate-500 hover:underline"
                    onClick={() => setFoto(null)}
                  >
                    Usar avatar
                  </button>
                )}
              </div>
              {errorFoto && (
                <p className="text-xs text-rose-700">{errorFoto}</p>
              )}
            </div>

            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold text-sky-700">Creador</p>
              <h2 className="ckg-display mt-1 text-2xl font-bold text-slate-900">
                Dr. Jhasmany Ricardo Ojeda Cardona
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-600">
                Médico Cirujano con especialización en Psiquiatría Clínica,
                experiencia en Medicina Ocupacional y Salud en el Trabajo (SST),
                y formación en psicoterapia basada en la evidencia: Terapia
                Cognitivo Conductual y Terapia Dialéctica Conductual.
                Certificación en Riesgo Psicosocial avalada por CENSOPAS.
              </p>
              <ul
                className="mt-3 flex flex-wrap justify-center gap-2 text-xs font-semibold sm:justify-start"
                aria-label="Formación y certificaciones"
              >
                {[
                  'Terapia Cognitivo Conductual (TCC)',
                  'Terapia Dialéctica Conductual (DBT)',
                  'Riesgo Psicosocial · CENSOPAS',
                ].map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-sky-50 px-3 py-1 text-sky-800 ring-1 ring-sky-200"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 rounded-2xl bg-sky-50 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-sky-800">
              <IconCorazon className="h-5 w-5" />
              <h3 className="ckg-display text-lg font-bold">
                Propósito del test
              </h3>
            </div>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              La residencia médica es una de las etapas más apasionantes, pero
              también más desafiantes física y emocionalmente en la vida de un
              médico. Muchas veces normalizamos el agotamiento extremo, el
              insomnio o la ansiedad bajo la idea de que ‘así es la guardia’.
              Este test interactivo nace con un propósito claro: detectar a
              tiempo cuando la batería se está agotando, romper el estigma de
              pedir ayuda entre colegas y ofrecer un puente seguro, confidencial
              y humano hacia el bienestar integral de nuestros residentes en el
              Hospital Nacional PNP Luis N. Sáenz.
            </p>
          </div>

          <button
            type="button"
            onClick={onContinuar}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-700 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-800 cursor-pointer"
          >
            Continuar al Registro y Consentimiento{' '}
            <IconFlechaDer className="h-5 w-5" />
          </button>

          <ul className="mt-6 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <IconCandado className="h-4 w-4 shrink-0 text-sky-700" />{' '}
              Voluntario y confidencial
            </li>
            <li className="flex items-center gap-2">
              <IconBalanza className="h-4 w-4 shrink-0 text-sky-700" /> Ley
              N.° 29733 · secreto médico
            </li>
            <li className="flex items-center gap-2">
              <IconSol className="h-4 w-4 shrink-0 text-sky-700" /> Resultados
              y estrategias al instante
            </li>
          </ul>
        </article>
      </div>
    </div>
  );
}
