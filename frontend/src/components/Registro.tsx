import { useMemo, useState, type ReactNode } from 'react';
import { ESPECIALIDADES, UNIVERSIDADES } from '../data/checkinData';
import type { AnioResidencia, FormResidente } from '../types/checkin';
import { validarFormulario } from '../utils/scoring';
import { IconCandado, IconFlechaDer, IconFlechaIzq } from './Icons';

interface RegistroProps {
  form: FormResidente;
  setForm: React.Dispatch<React.SetStateAction<FormResidente>>;
  consent: boolean;
  setConsent: (val: boolean) => void;
  onVolver: () => void;
  onIniciar: () => void;
}

function Campo({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-slate-700">
        {label} <span className="text-rose-600">*</span>
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p className="text-sm text-rose-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls = (error?: string) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100 ${
    error ? 'border-rose-400' : 'border-slate-300'
  }`;

export function Registro({
  form,
  setForm,
  consent,
  setConsent,
  onVolver,
  onIniciar,
}: RegistroProps) {
  const [touched, setTouched] = useState<Partial<Record<keyof FormResidente, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

  const errores = useMemo(() => validarFormulario(form), [form]);
  const getError = (campo: keyof FormResidente) =>
    submitted || touched[campo] ? errores[campo] : undefined;

  const setCampo =
    (campo: keyof FormResidente) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [campo]: e.target.value }));

  const touchCampo = (campo: keyof FormResidente) => () =>
    setTouched((prev) => ({ ...prev, [campo]: true }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!consent) return;
    const primerError = Object.keys(errores)[0];
    if (primerError) {
      const el = document.getElementById(`f-${primerError}`);
      if (el) {
        el.focus();
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
      return;
    }
    onIniciar();
  };

  return (
    <div className="ckg-in mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <button
        type="button"
        onClick={onVolver}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline cursor-pointer"
      >
        <IconFlechaIzq className="h-4 w-4" /> Volver
      </button>

      <h1 className="ckg-display text-3xl font-extrabold text-slate-900">
        Registro y consentimiento
      </h1>
      <p className="mt-2 text-base text-slate-600">
        Antes de empezar, lee el consentimiento y completa tus datos. Todos los
        campos son obligatorios.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
          <div className="flex items-center gap-2 text-blue-900">
            <IconCandado className="h-5 w-5" />
            <h2 className="ckg-display text-xl font-bold">
              Consentimiento informado
            </h2>
          </div>

          <div
            className="mt-4 max-h-72 space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700"
            tabIndex={0}
          >
            <p>
              Te invitamos a participar en un{' '}
              <strong>tamizaje breve de bienestar</strong> dirigido a médicos
              residentes del Hospital Nacional PNP “Luis N. Sáenz”, conducido
              por el Dr. Jhasmany Ricardo Ojeda Cardona.
            </p>
            <p>
              <strong>Voluntario.</strong> Tu participación es libre. Puedes no
              responder o retirarte en cualquier momento, sin ninguna
              consecuencia académica, laboral ni institucional.
            </p>
            <p>
              <strong>Confidencial.</strong> Tus respuestas están protegidas por
              el secreto médico profesional y por la Ley N.° 29733, Ley de
              Protección de Datos Personales del Perú, y su reglamento.
            </p>
            <p>
              <strong>Uso exclusivo y custodia.</strong> Los datos serán
              custodiados únicamente por el médico responsable, con la sola
              finalidad de brindarte soporte clínico oportuno.{' '}
              <strong>
                Nunca se compartirán con jefaturas de servicio, comités
                académicos ni universidades con fines evaluativos o punitivos.
              </strong>
            </p>
            <p>
              <strong>Contacto de apoyo.</strong> Si tus respuestas sugieren un
              riesgo importante para tu salud o tu vida, el médico responsable
              podrá contactarte de forma confidencial para ofrecerte apoyo.
            </p>
            <p>
              <strong>No es un diagnóstico.</strong> Es una herramienta de
              detección temprana. Un resultado elevado indica que vale la pena
              conversar con un profesional, no que algo esté “mal” contigo.
            </p>
            <p>
              <strong>Tus derechos.</strong> Puedes ejercer tus derechos de
              acceso, rectificación, cancelación y oposición (ARCO) dirigiéndote
              al médico responsable.
            </p>
          </div>

          <label
            className={`mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
              consent
                ? 'border-emerald-400 bg-emerald-50'
                : submitted
                  ? 'border-rose-300 bg-rose-50'
                  : 'border-slate-200 bg-white'
            }`}
          >
            <input
              id="f-consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-6 w-6 shrink-0 accent-emerald-600"
            />
            <span className="text-base font-medium text-slate-800">
              He leído y acepto el Consentimiento Informado para participar
              voluntariamente en este tamizaje.
            </span>
          </label>
          {submitted && !consent && (
            <p className="mt-2 text-sm text-rose-700" role="alert">
              Para continuar debes aceptar el consentimiento informado.
            </p>
          )}
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
          <h2 className="ckg-display text-xl font-bold text-blue-900">
            Identificación
          </h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Campo
                id="f-nombres"
                label="Nombres y apellidos completos"
                error={getError('nombres')}
              >
                <input
                  id="f-nombres"
                  autoComplete="name"
                  value={form.nombres}
                  onChange={setCampo('nombres')}
                  onBlur={touchCampo('nombres')}
                  className={inputCls(getError('nombres'))}
                  placeholder="Ej. María Fernanda Quispe Rojas"
                />
              </Campo>
            </div>

            <Campo
              id="f-dni"
              label="DNI"
              error={getError('dni')}
              hint="8 dígitos"
            >
              <input
                id="f-dni"
                inputMode="numeric"
                maxLength={8}
                value={form.dni}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    dni: e.target.value.replace(/\D/g, '').slice(0, 8),
                  }))
                }
                onBlur={touchCampo('dni')}
                className={inputCls(getError('dni'))}
                placeholder="12345678"
              />
            </Campo>

            <Campo id="f-edad" label="Edad" error={getError('edad')}>
              <input
                id="f-edad"
                inputMode="numeric"
                maxLength={2}
                value={form.edad}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    edad: e.target.value.replace(/\D/g, '').slice(0, 2),
                  }))
                }
                onBlur={touchCampo('edad')}
                className={inputCls(getError('edad'))}
                placeholder="Años"
              />
            </Campo>

            <div className="sm:col-span-2">
              <Campo
                id="f-anio"
                label="Año de residentado médico"
                error={getError('anio')}
              >
                <div
                  id="f-anio"
                  tabIndex={-1}
                  role="radiogroup"
                  aria-label="Año de residentado"
                  className="grid grid-cols-4 gap-2"
                >
                  {(['R1', 'R2', 'R3', 'R4'] as AnioResidencia[]).map(
                    (anio) => (
                      <button
                        key={anio}
                        type="button"
                        role="radio"
                        aria-checked={form.anio === anio}
                        onClick={() => {
                          setForm((prev) => ({ ...prev, anio }));
                          setTouched((prev) => ({ ...prev, anio: true }));
                        }}
                        className={`rounded-xl border-2 py-3 text-base font-bold transition cursor-pointer ${
                          form.anio === anio
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                        }`}
                      >
                        {anio}
                      </button>
                    ),
                  )}
                </div>
              </Campo>
            </div>

            <div className="sm:col-span-2">
              <Campo
                id="f-universidad"
                label="Universidad de procedencia"
                error={getError('universidad')}
              >
                <select
                  id="f-universidad"
                  value={form.universidad}
                  onChange={setCampo('universidad')}
                  onBlur={touchCampo('universidad')}
                  className={inputCls(getError('universidad'))}
                >
                  <option value="">Selecciona…</option>
                  {UNIVERSIDADES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>

            <div className="sm:col-span-2">
              <Campo
                id="f-especialidad"
                label="Especialidad médica"
                error={getError('especialidad')}
              >
                <select
                  id="f-especialidad"
                  value={form.especialidad}
                  onChange={setCampo('especialidad')}
                  onBlur={touchCampo('especialidad')}
                  className={inputCls(getError('especialidad'))}
                >
                  <option value="">Selecciona…</option>
                  {ESPECIALIDADES.map((esp) => (
                    <option key={esp} value={esp}>
                      {esp === 'Otra' ? 'Otra (especificar)' : esp}
                    </option>
                  ))}
                </select>
                {form.especialidad === 'Otra' && (
                  <input
                    aria-label="Especifica tu especialidad"
                    value={form.especialidadOtra}
                    onChange={setCampo('especialidadOtra')}
                    onBlur={touchCampo('especialidad')}
                    className={`${inputCls(getError('especialidad'))} mt-2`}
                    placeholder="Escribe tu especialidad"
                  />
                )}
              </Campo>
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={!consent}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-lg font-semibold shadow-lg transition ${
            consent
              ? 'bg-blue-700 text-white shadow-blue-900/20 hover:bg-blue-800 cursor-pointer'
              : 'cursor-not-allowed bg-slate-300 text-slate-500 shadow-none'
          }`}
        >
          Comenzar el Check-in <IconFlechaDer className="h-5 w-5" />
        </button>

        {!consent && (
          <p className="text-center text-sm text-slate-500">
            Marca la casilla de consentimiento para habilitar el inicio.
          </p>
        )}
      </form>
    </div>
  );
}
