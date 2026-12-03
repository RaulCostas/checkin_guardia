import { useMemo, useRef, useState } from 'react';
import {
  COLUMNAS_DETALLE,
  COLUMNAS_PRINCIPALES,
  CONFIG,
  ESTRATEGIAS,
  INTERPRETACIONES,
  NIVELES,
  RIESGO_STYLES,
  TONOS,
} from '../data/checkinData';
import type {
  DimensionResultado,
  EstadoEnvio,
  RegistroCsv,
  ResultadoBienestar,
} from '../types/checkin';
import {
  descargarCsvArchivo,
  generarCsvRegistro,
  pad2,
  PESO_RIESGO,
} from '../utils/scoring';
import {
  getNivelIcon,
  IconCheck,
  IconCopiar,
  IconCorazon,
  IconDescargar,
  IconEnviar,
  IconReloj,
  IconTabla,
  IconTelefono,
} from './Icons';
import { InsigniaNivel, Semaforo } from './InsigniaNivel';
import { SuspiroFisiologico } from './SuspiroFisiologico';

function TarjetaAlerta({
  suicida,
  envio,
}: {
  suicida: boolean;
  envio: EstadoEnvio;
}) {
  const c = CONFIG.CONTACTO;
  return (
    <section
      className="ckg-in rounded-3xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-rose-50 p-6 shadow-sm sm:p-8"
      aria-labelledby="alerta-titulo"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-md">
          <IconCorazon className="h-6 w-6" />
        </div>
        <div>
          <h2
            id="alerta-titulo"
            className="ckg-display text-2xl font-bold text-orange-950"
          >
            Tu bienestar es nuestra prioridad
          </h2>
          <p className="mt-2 text-base leading-relaxed text-orange-950/90">
            {suicida
              ? 'Gracias por responder con honestidad. Lo que compartiste importa, y no tienes que atravesarlo solo/a. Muchos colegas han vivido momentos así durante la residencia y, con apoyo, han salido adelante. Te invitamos a conversar hoy mismo con el equipo de Salud Mental.'
              : 'Tus respuestas muestran que tu batería está en zona roja en al menos una dimensión. No es un fracaso: es una señal para recibir apoyo. Una conversación confidencial con el equipo puede marcar la diferencia.'}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-orange-100">
          <p className="text-xs font-semibold text-orange-700">
            Apoyo en tu hospital
          </p>
          <p className="mt-1 font-bold text-slate-900">{c.servicio}</p>
          <p className="text-sm text-slate-600">{c.hospital}</p>
          <p className="mt-1 text-sm text-slate-600">
            Responsable: {c.responsable}
          </p>
          <div className="mt-3 space-y-1.5 text-sm">
            {c.telefono && (
              <p className="flex items-center gap-2">
                <IconTelefono className="h-4 w-4 text-orange-600" />
                <a
                  className="font-semibold text-blue-700 underline"
                  href={`tel:${c.telefono.replace(/\s/g, '')}`}
                >
                  {c.telefono}
                </a>
              </p>
            )}
            {c.whatsapp && (
              <p className="flex items-center gap-2">
                <IconEnviar className="h-4 w-4 text-orange-600" />
                <a
                  className="font-semibold text-blue-700 underline"
                  href={`https://wa.me/${c.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp +{c.whatsapp}
                </a>
              </p>
            )}
            {c.correo && (
              <p className="flex items-center gap-2">
                <IconEnviar className="h-4 w-4 text-orange-600" />
                <span className="font-semibold text-slate-800">{c.correo}</span>
              </p>
            )}
            {!c.telefono && !c.whatsapp && !c.correo && (
              <p className="text-slate-700">
                Acércate al servicio o pide a un colega de confianza que te
                acompañe.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-orange-100">
          <p className="text-xs font-semibold text-orange-700">
            Atención inmediata en Perú
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="ckg-display text-3xl font-extrabold text-slate-900">
              113
            </span>
            <span className="font-semibold text-slate-800">opción 5</span>
          </p>
          <p className="text-sm text-slate-600">
            Línea de salud mental del MINSA · gratuita · 24 horas
          </p>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="ckg-display text-3xl font-extrabold text-rose-700">
              106
            </span>
            <span className="font-semibold text-slate-800">SAMU</span>
          </p>
          <p className="text-sm text-slate-600">
            Emergencias médicas · gratuito
          </p>
        </div>
      </div>

      {suicida && (
        <p className="mt-4 rounded-2xl bg-white/70 p-4 text-sm font-medium leading-relaxed text-rose-900 ring-1 ring-rose-200">
          Si ahora mismo sientes que podrías hacerte daño: acude a Emergencia
          del hospital o llama al 106, no te quedes solo/a y avisa a alguien de
          confianza.
        </p>
      )}

      {envio === 'ok' && (
        <p className="mt-4 flex items-center gap-2 text-sm text-emerald-800">
          <IconCheck className="h-4 w-4" sw={3} /> Tus resultados se registraron
          de forma confidencial en el sistema del médico responsable.
        </p>
      )}
    </section>
  );
}

function TarjetaDimension({ d }: { d: DimensionResultado }) {
  const riesgoStyle = RIESGO_STYLES[d.riesgo];
  const tono = TONOS[d.nv.tono];
  const Icono = getNivelIcon(d.nv.n);

  return (
    <article className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start gap-3 sm:gap-4">
        <Semaforo riesgo={d.riesgo} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg text-white ${tono.bg}`}
            >
              <Icono className="h-4 w-4" />
            </span>
            <p className={`text-xs font-bold ${tono.text}`}>{d.escala}</p>
          </div>
          <h3 className="ckg-display mt-1.5 text-lg font-bold text-slate-900">
            {d.nombre}
          </h3>
          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${riesgoStyle.pill}`}
          >
            {riesgoStyle.label}
          </span>
        </div>
        <p className="text-right">
          <span className="ckg-display text-3xl font-extrabold tabular-nums text-slate-900">
            {d.puntaje}
          </span>
          <span className="text-sm text-slate-500">/{d.max}</span>
        </p>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${riesgoStyle.bar}`}
          style={{ width: `${Math.max(4, (d.puntaje / d.max) * 100)}%` }}
        />
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        {d.suicida
          ? 'Indicaste pensamientos de muerte o de hacerte daño. Es importante y tiene ayuda: revisa la tarjeta de apoyo prioritario.'
          : INTERPRETACIONES[d.key][d.riesgo]}
      </p>
      {d.detalle && (
        <p className="mt-1 text-xs text-slate-500">{d.detalle}</p>
      )}

      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold text-slate-500">
          Micro-estrategias para tu guardia
        </p>
        {ESTRATEGIAS[d.key].map((est) => (
          <div key={est.t} className={`rounded-xl p-3 ${tono.soft}`}>
            <p className={`text-sm font-bold ${tono.text}`}>{est.t}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
              {est.d}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}

function PanelDatos({
  registro,
  envio,
  errorEnvio,
  onReenviar,
}: {
  registro: RegistroCsv;
  envio: EstadoEnvio;
  errorEnvio: string;
  onReenviar: () => void;
}) {
  const csv = useMemo(() => generarCsvRegistro(registro), [registro]);
  const [avisoCsv, setAvisoCsv] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const filename = `checkin_guardia_${registro.DNI}_${registro.Fecha.slice(0, 10)}.csv`;

  const handleDescargar = () => {
    const res = descargarCsvArchivo(filename, csv);
    setAvisoCsv(res.msg);
  };

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(csv);
      setAvisoCsv('CSV copiado. Pégalo en Excel o Google Sheets.');
    } catch {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.select();
      }
      setAvisoCsv('Texto seleccionado: cópialo con Ctrl+C / Cmd+C.');
    }
  };

  return (
    <details className="group rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 sm:p-6">
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white">
            <IconTabla className="h-5 w-5" />
          </span>
          <span>
            <span className="ckg-display block text-lg font-bold text-slate-900">
              Panel de gestión de datos
            </span>
            <span className="block text-sm text-slate-500">
              Uso exclusivo del médico responsable · Investigador
            </span>
          </span>
        </span>
        <span className="text-sm font-semibold text-blue-700 group-open:hidden">
          Abrir
        </span>
        <span className="hidden text-sm font-semibold text-blue-700 group-open:inline">
          Cerrar
        </span>
      </summary>

      <div className="border-t border-slate-100 p-5 sm:p-6">
        <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200">
          <table className="w-full text-left text-sm">
            <tbody>
              {COLUMNAS_PRINCIPALES.map((col, idx) => {
                const val = String(registro[col]);
                const esCritico =
                  (col === 'Prioridad_Clinica' && /^P[12]/.test(val)) ||
                  (col === 'Alerta_Riesgo_Suicida' && val === 'SI');
                return (
                  <tr
                    key={col}
                    className={idx % 2 ? 'bg-slate-50' : 'bg-white'}
                  >
                    <th className="whitespace-nowrap px-4 py-2 font-mono text-xs font-medium text-slate-500">
                      {col}
                    </th>
                    <td
                      className={`px-4 py-2 font-medium ${
                        esCritico ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {val}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          El CSV incluye además: {COLUMNAS_DETALLE.length} columnas de detalle
          (riesgo PHQ-2, duración y respuestas ítem por ítem).
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDescargar}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            <IconDescargar className="h-4 w-4" /> Descargar CSV
          </button>
          <button
            type="button"
            onClick={handleCopiar}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-slate-400 cursor-pointer"
          >
            <IconCopiar className="h-4 w-4" /> Copiar CSV
          </button>
          <button
            type="button"
            onClick={onReenviar}
            disabled={envio === 'enviando'}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-slate-400 disabled:opacity-50 cursor-pointer"
          >
            <IconEnviar className="h-4 w-4" />{' '}
            {envio === 'ok' ? 'Reenviar al servidor' : 'Guardar en servidor'}
          </button>
        </div>

        {avisoCsv && (
          <p className="mt-3 text-sm font-medium text-slate-700" aria-live="polite">
            {avisoCsv}
          </p>
        )}

        <p
          className={`mt-2 text-sm ${
            envio === 'ok'
              ? 'text-emerald-700'
              : envio === 'error'
                ? 'text-rose-700'
                : 'text-slate-500'
          }`}
        >
          {envio === 'enviando' && 'Guardando registro en la base de datos…'}
          {envio === 'ok' && 'Registro guardado correctamente en el servidor.'}
          {envio === 'error' &&
            (errorEnvio ||
              'No se pudo conectar con el servidor. Puedes reintentar o descargar el CSV como respaldo.')}
        </p>

        <textarea
          ref={textareaRef}
          readOnly
          value={csv}
          rows={3}
          aria-label="Contenido CSV"
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-600"
        />
      </div>
    </details>
  );
}

interface ResultadosProps {
  res: ResultadoBienestar;
  registro: RegistroCsv;
  duracionSeg: number;
  envio: EstadoEnvio;
  errorEnvio: string;
  onReenviar: () => void;
  onNuevo: () => void;
}

export function Resultados({
  res,
  registro,
  duracionSeg,
  envio,
  errorEnvio,
  onReenviar,
  onNuevo,
}: ResultadosProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const dimsOrdenadas = res.alerta
    ? [...res.dims].sort((a, b) => PESO_RIESGO[b.riesgo] - PESO_RIESGO[a.riesgo])
    : res.dims;

  const primerNombre = registro.Nombres_Apellidos.split(' ')[0];

  return (
    <div className="ckg-in">
      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 px-5 pb-10 pt-8 text-white">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {NIVELES.map((nv) => (
              <InsigniaNivel key={nv.n} nivel={nv} ganada />
            ))}
            <span className="ml-1 text-sm font-semibold text-cyan-200">
              5/5 insignias
            </span>
          </div>

          <h1 className="ckg-display mt-5 text-3xl font-extrabold sm:text-4xl">
            Gracias, {primerNombre}. Tu Check-in está completo.
          </h1>
          <p className="mt-2 flex items-center gap-2 text-base text-white/85">
            <IconReloj className="h-4 w-4" /> Lo completaste en{' '}
            {Math.floor(duracionSeg / 60)} min {pad2(duracionSeg % 60)} s. Este
            es tu perfil de hoy.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:py-8">
        {/* Estado de guardado en el backend */}
        {envio === 'enviando' && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-sm font-medium text-sky-900"
          >
            <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
            <span>
              Guardando tu Check-in de forma confidencial en el servidor…
            </span>
          </div>
        )}

        {envio === 'ok' && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <IconCheck className="h-4 w-4" sw={3} />
            </span>
            <span>
              <strong>Check-in guardado correctamente.</strong> Tus respuestas y
              resultados quedaron registrados de forma confidencial.
            </span>
          </div>
        )}

        {envio === 'error' && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-bold">No se pudo guardar en el servidor</p>
              <p className="mt-0.5 text-rose-800">
                {errorEnvio ||
                  'Verifica tu conexión e inténtalo de nuevo, o descarga el CSV de respaldo.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onReenviar}
              className="shrink-0 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
            >
              Reintentar guardado
            </button>
          </div>
        )}

        {res.alerta && <TarjetaAlerta suicida={res.suicida} envio={envio} />}

        <section>
          <h2 className="ckg-display text-2xl font-bold text-slate-900">
            Tu semáforo por dimensiones
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Verde: bajo · Ámbar: moderado · Rojo: alto. Es un tamizaje, no un
            diagnóstico.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {dimsOrdenadas.map((d) => (
              <TarjetaDimension key={d.key} d={d} />
            ))}
          </div>
        </section>

        <SuspiroFisiologico />

        {!res.alerta && (
          <section className="rounded-3xl bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <p className="font-bold text-slate-900">
              Si en algún momento lo necesitas
            </p>
            <p className="mt-1">
              {CONFIG.CONTACTO.servicio} · {CONFIG.CONTACTO.hospital}. Línea
              113, opción 5 (MINSA, gratuita, 24 h). Emergencias: 106 (SAMU).
            </p>
          </section>
        )}

        <PanelDatos
          registro={registro}
          envio={envio}
          errorEnvio={errorEnvio}
          onReenviar={onReenviar}
        />

        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              if (confirmReset) {
                onNuevo();
              } else {
                setConfirmReset(true);
                window.setTimeout(() => setConfirmReset(false), 4000);
              }
            }}
            className={`rounded-xl px-5 py-3 text-sm font-semibold transition cursor-pointer ${
              confirmReset
                ? 'bg-rose-600 text-white'
                : 'text-blue-700 hover:bg-blue-50'
            }`}
          >
            {confirmReset
              ? 'Toca de nuevo para borrar estos datos'
              : 'Finalizar y registrar a otro residente'}
          </button>
          <p className="max-w-md text-center text-xs text-slate-500">
            Al finalizar, los datos se borran de esta pantalla.
          </p>
        </div>
      </div>
    </div>
  );
}
