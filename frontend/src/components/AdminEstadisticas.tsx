import { useMemo } from 'react';
import type { CheckinGuardiaRecord, RiesgoCsv } from '../types/checkin';
import { pad2 } from '../utils/scoring';

interface AdminEstadisticasProps {
  registros: CheckinGuardiaRecord[];
  totalSinFiltro: number;
}

interface GrupoConteo {
  label: string;
  count: number;
  alertas: number;
  pct: number;
}

function agruparPor(
  registros: CheckinGuardiaRecord[],
  extractor: (r: CheckinGuardiaRecord) => string,
): GrupoConteo[] {
  const mapa = new Map<string, { count: number; alertas: number }>();
  for (const r of registros) {
    const key = extractor(r) || 'No especificado';
    const actual = mapa.get(key) || { count: 0, alertas: 0 };
    actual.count += 1;
    if (r.alertaCritica) actual.alertas += 1;
    mapa.set(key, actual);
  }
  const total = registros.length || 1;
  return Array.from(mapa.entries())
    .map(([label, { count, alertas }]) => ({
      label,
      count,
      alertas,
      pct: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

function BarraHorizontal({
  label,
  count,
  pct,
  alertas,
  maxCount,
  barClass = 'bg-blue-600',
}: {
  label: string;
  count: number;
  pct: number;
  alertas?: number;
  maxCount: number;
  barClass?: string;
}) {
  const widthPct = maxCount > 0 ? Math.max(4, Math.round((count / maxCount) * 100)) : 0;
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex min-w-0 items-start justify-between gap-2 text-xs">
        <span
          className="min-w-0 flex-1 break-words font-medium leading-snug text-slate-700 sm:truncate"
          title={label}
        >
          {label}
        </span>
        <span className="shrink-0 whitespace-nowrap tabular-nums text-slate-500">
          <strong className="font-semibold text-slate-900">{count}</strong> ({pct}%)
          {alertas && alertas > 0 ? (
            <span className="ml-1.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
              {alertas} alerta{alertas > 1 ? 's' : ''}
            </span>
          ) : null}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barClass}`}
          style={{ width: `${count === 0 ? 0 : widthPct}%` }}
        />
      </div>
    </div>
  );
}

export function AdminEstadisticas({
  registros,
  totalSinFiltro,
}: AdminEstadisticasProps) {
  const stats = useMemo(() => {
    const total = registros.length;
    if (total === 0) return null;

    // 1. Edad
    const edades = registros.map((r) => r.edad);
    const edadProm = (edades.reduce((a, b) => a + b, 0) / total).toFixed(1);
    const edadMin = Math.min(...edades);
    const edadMax = Math.max(...edades);

    const rangosDef = [
      { label: '20 – 25 años', min: 20, max: 25 },
      { label: '26 – 30 años', min: 26, max: 30 },
      { label: '31 – 35 años', min: 31, max: 35 },
      { label: '36 – 40 años', min: 36, max: 40 },
      { label: '41+ años', min: 41, max: 120 },
    ];
    const porEdad = rangosDef.map((rg) => {
      const items = registros.filter((r) => r.edad >= rg.min && r.edad <= rg.max);
      return {
        label: rg.label,
        count: items.length,
        alertas: items.filter((r) => r.alertaCritica).length,
        pct: Math.round((items.length / total) * 100),
      };
    });

    // 2. Año de residentado (orden fijo R1..R4)
    const porAnio = (['R1', 'R2', 'R3', 'R4'] as const).map((anio) => {
      const items = registros.filter((r) => r.anioResidencia === anio);
      return {
        label: anio,
        count: items.length,
        alertas: items.filter((r) => r.alertaCritica).length,
        pct: Math.round((items.length / total) * 100),
      };
    });

    // 3. Universidad y Especialidad
    const porUniversidad = agruparPor(registros, (r) => r.universidad);
    const porEspecialidad = agruparPor(registros, (r) => r.especialidad);

    // 4. Semáforo por dimensión clínica + promedio
    const contarRiesgo = (getter: (r: CheckinGuardiaRecord) => RiesgoCsv) => {
      let bajo = 0;
      let moderado = 0;
      let alto = 0;
      for (const r of registros) {
        const v = getter(r);
        if (v === 'Bajo') bajo++;
        else if (v === 'Moderado') moderado++;
        else alto++;
      }
      return { bajo, moderado, alto };
    };

    const prom = (getter: (r: CheckinGuardiaRecord) => number) =>
      (registros.reduce((acc, r) => acc + getter(r), 0) / total).toFixed(1);

    const dimensiones = [
      {
        nombre: 'Estrés percibido (PSS-4)',
        prom: prom((r) => r.puntajeEstres),
        max: 16,
        ...contarRiesgo((r) => r.riesgoEstres),
      },
      {
        nombre: 'Ansiedad (GAD-2)',
        prom: prom((r) => r.puntajeAnsiedad),
        max: 6,
        ...contarRiesgo((r) => r.riesgoAnsiedad),
      },
      {
        nombre: 'Ánimo y seguridad (PHQ-2 + Í9)',
        prom: prom((r) => r.puntajeDepresion),
        max: 6,
        ...contarRiesgo((r) => r.riesgoAnimo),
      },
      {
        nombre: 'Burnout (MBI-2)',
        prom: prom((r) => r.puntajeBurnout),
        max: 12,
        ...contarRiesgo((r) => r.riesgoBurnout),
      },
      {
        nombre: 'Consumo / Sustancias (AUDIT-C)',
        prom: prom((r) => r.puntajeConsumo),
        max: 12,
        ...contarRiesgo((r) => r.riesgoConsumo),
      },
    ];

    // 5. Prioridad clínica (donut) + métricas operativas
    const p1 = registros.filter((r) => r.prioridadClinica.startsWith('P1')).length;
    const p2 = registros.filter((r) => r.prioridadClinica.startsWith('P2')).length;
    const p3 = registros.filter((r) => r.prioridadClinica.startsWith('P3')).length;
    const p4 = registros.filter((r) => r.prioridadClinica.startsWith('P4')).length;
    const tasaAlerta = Math.round(((p1 + p2) / total) * 100);
    const duracionPromSeg = Math.round(
      registros.reduce((acc, r) => acc + (r.duracionSeg || 0), 0) / total,
    );

    return {
      total,
      edadProm,
      edadMin,
      edadMax,
      porEdad,
      porAnio,
      porUniversidad,
      porEspecialidad,
      dimensiones,
      prioridades: [
        { key: 'P1', label: 'P1 · Urgente (Í9+)', count: p1, color: '#e11d48', dot: 'bg-rose-600' },
        { key: 'P2', label: 'P2 · Alta', count: p2, color: '#f97316', dot: 'bg-orange-500' },
        { key: 'P3', label: 'P3 · Moderada', count: p3, color: '#f59e0b', dot: 'bg-amber-500' },
        { key: 'P4', label: 'P4 · Baja (rutina)', count: p4, color: '#10b981', dot: 'bg-emerald-500' },
      ],
      tasaAlerta,
      duracionPromSeg,
    };
  }, [registros]);

  if (!stats) {
    return null;
  }

  // Donut SVG geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAcumulado = 0;

  const maxEdad = Math.max(...stats.porEdad.map((x) => x.count), 1);
  const maxAnio = Math.max(...stats.porAnio.map((x) => x.count), 1);
  const maxUniv = Math.max(...stats.porUniversidad.map((x) => x.count), 1);
  const maxEsp = Math.max(...stats.porEspecialidad.map((x) => x.count), 1);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="ckg-display text-lg font-extrabold text-slate-900">
            Cuadros estadísticos
          </h2>
          <p className="text-xs text-slate-500">
            {registros.length === totalSinFiltro
              ? `Basado en el total de ${stats.total} check-in${stats.total === 1 ? '' : 's'} registrado${stats.total === 1 ? '' : 's'}.`
              : `Mostrando estadísticas filtradas (${stats.total} de ${totalSinFiltro} registros).`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
            Duración prom.:{' '}
            <strong className="tabular-nums text-slate-900">
              {Math.floor(stats.duracionPromSeg / 60)}:{pad2(stats.duracionPromSeg % 60)} min
            </strong>
          </span>
          <span className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
            Tasa alerta (P1+P2):{' '}
            <strong
              className={`tabular-nums ${
                stats.tasaAlerta > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {stats.tasaAlerta}%
            </strong>
          </span>
        </div>
      </div>

      {/* Fila 1: Semáforo por dimensión clínica + Prioridad clínica (Donut) */}
      <div className="grid gap-4 lg:grid-cols-3">
        <article className="min-w-0 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="ckg-display text-base font-bold text-slate-900">
                Riesgo por dimensión clínica
              </h3>
              <p className="text-xs text-slate-500">
                Distribución Bajo / Moderado / Alto y puntaje promedio
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Bajo
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                Moderado
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Alto
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            {stats.dimensiones.map((d) => {
              const pBajo = Math.round((d.bajo / stats.total) * 100);
              const pMod = Math.round((d.moderado / stats.total) * 100);
              const pAlto = Math.round((d.alto / stats.total) * 100);
              return (
                <div key={d.nombre} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800">
                      {d.nombre}
                    </span>
                    <span className="tabular-nums text-slate-500">
                      Prom.{' '}
                      <strong className="text-slate-900">
                        {d.prom}/{d.max}
                      </strong>{' '}
                      · <span className="text-emerald-700">{d.bajo}B</span> /{' '}
                      <span className="text-amber-700">{d.moderado}M</span> /{' '}
                      <span className="text-rose-700">{d.alto}A</span>
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    {d.bajo > 0 && (
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${pBajo}%` }}
                        title={`Bajo: ${d.bajo} (${pBajo}%)`}
                      />
                    )}
                    {d.moderado > 0 && (
                      <div
                        className="h-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${pMod}%` }}
                        title={`Moderado: ${d.moderado} (${pMod}%)`}
                      />
                    )}
                    {d.alto > 0 && (
                      <div
                        className="h-full bg-rose-500 transition-all duration-500"
                        style={{ width: `${pAlto}%` }}
                        title={`Alto: ${d.alto} (${pAlto}%)`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
          <div>
            <h3 className="ckg-display text-base font-bold text-slate-900">
              Distribución por prioridad
            </h3>
            <p className="text-xs text-slate-500">
              Clasificación clínica P1 – P4
            </p>
          </div>

          <div className="my-4 flex items-center justify-center">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="18"
                />
                {stats.prioridades.map((seg) => {
                  if (seg.count === 0) return null;
                  const frac = seg.count / stats.total;
                  const dash = frac * circumference;
                  const currentOffset = offsetAcumulado;
                  offsetAcumulado += dash;
                  return (
                    <circle
                      key={seg.key}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={-currentOffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="ckg-display text-2xl font-extrabold text-slate-900">
                  {stats.total}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  total
                </span>
              </div>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs">
            {stats.prioridades.map((seg) => (
              <li
                key={seg.key}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 text-slate-700">
                  <span className={`h-2.5 w-2.5 rounded-full ${seg.dot}`} />
                  {seg.label}
                </span>
                <span className="tabular-nums font-semibold text-slate-900">
                  {seg.count}{' '}
                  <span className="font-normal text-slate-500">
                    ({Math.round((seg.count / stats.total) * 100)}%)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* Fila 2: Edad + Año de residentado */}
      <div className="grid gap-4 md:grid-cols-2">
        <article className="min-w-0 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="ckg-display text-base font-bold text-slate-900">
                Distribución por edad
              </h3>
              <p className="text-xs text-slate-500">
                Rangos etarios de los médicos residentes
              </p>
            </div>
            <div className="flex gap-2 text-center text-[11px]">
              <div className="rounded-xl bg-sky-50 px-2.5 py-1 ring-1 ring-sky-200">
                <p className="font-bold text-sky-800">{stats.edadProm}</p>
                <p className="text-sky-700">Prom.</p>
              </div>
              <div className="rounded-xl bg-slate-50 px-2.5 py-1 ring-1 ring-slate-200">
                <p className="font-bold text-slate-800">
                  {stats.edadMin}–{stats.edadMax}
                </p>
                <p className="text-slate-500">Rango</p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {stats.porEdad.map((item) => (
              <BarraHorizontal
                key={item.label}
                label={item.label}
                count={item.count}
                pct={item.pct}
                alertas={item.alertas}
                maxCount={maxEdad}
                barClass="bg-sky-500"
              />
            ))}
          </div>
        </article>

        <article className="min-w-0 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
          <h3 className="ckg-display text-base font-bold text-slate-900">
            Año de residentado médico
          </h3>
          <p className="text-xs text-slate-500">
            Participación y alertas críticas por nivel (R1 – R4)
          </p>

          <div className="mt-4 space-y-3">
            {stats.porAnio.map((item) => (
              <BarraHorizontal
                key={item.label}
                label={`Residente ${item.label}`}
                count={item.count}
                pct={item.pct}
                alertas={item.alertas}
                maxCount={maxAnio}
                barClass="bg-indigo-500"
              />
            ))}
          </div>
        </article>
      </div>

      {/* Fila 3: Universidad de procedencia + Especialidad médica */}
      <div className="grid gap-4 md:grid-cols-2">
        <article className="min-w-0 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
          <h3 className="ckg-display text-base font-bold text-slate-900">
            Universidad de procedencia
          </h3>
          <p className="text-xs text-slate-500">
            {stats.porUniversidad.length} universidad
            {stats.porUniversidad.length === 1 ? '' : 'es'} registrada
            {stats.porUniversidad.length === 1 ? '' : 's'}
          </p>

          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto overflow-x-hidden pr-1">
            {stats.porUniversidad.map((item) => (
              <BarraHorizontal
                key={item.label}
                label={item.label}
                count={item.count}
                pct={item.pct}
                alertas={item.alertas}
                maxCount={maxUniv}
                barClass="bg-cyan-600"
              />
            ))}
          </div>
        </article>

        <article className="min-w-0 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
          <h3 className="ckg-display text-base font-bold text-slate-900">
            Especialidad médica
          </h3>
          <p className="text-xs text-slate-500">
            {stats.porEspecialidad.length} especialidad
            {stats.porEspecialidad.length === 1 ? '' : 'es'} registrada
            {stats.porEspecialidad.length === 1 ? '' : 's'}
          </p>

          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto overflow-x-hidden pr-1">
            {stats.porEspecialidad.map((item) => (
              <BarraHorizontal
                key={item.label}
                label={item.label}
                count={item.count}
                pct={item.pct}
                alertas={item.alertas}
                maxCount={maxEsp}
                barClass="bg-teal-600"
              />
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
