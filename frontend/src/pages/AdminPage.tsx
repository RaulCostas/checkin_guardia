import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { AdminEstadisticas } from '../components/AdminEstadisticas';
import {
  IconCandado,
  IconDescargar,
  IconFlechaIzq,
  IconImpresora,
  IconPdf,
  IconTabla,
} from '../components/Icons';
import { obtenerCheckinsAdmin } from '../services/api';
import type { CheckinGuardiaRecord, RiesgoCsv } from '../types/checkin';
import {
  exportarRegistroPdf,
  exportarTablaPdf,
  imprimirRegistro,
  imprimirTabla,
} from '../utils/pdfReport';
import { fechaLimaArchivo, formatearFecha } from '../utils/scoring';

const STORAGE_KEY = 'ckg_admin_token';
const POR_PAGINA = 10;

const RIESGO_BADGE: Record<RiesgoCsv, string> = {
  Bajo: 'bg-emerald-100 text-emerald-800',
  Moderado: 'bg-amber-100 text-amber-800',
  Alto: 'bg-rose-100 text-rose-800',
};

function prioridadBadge(prioridad: string): string {
  if (prioridad.startsWith('P1')) {
    return 'bg-rose-600 text-white';
  }
  if (prioridad.startsWith('P2')) {
    return 'bg-orange-100 text-orange-900 ring-1 ring-orange-300';
  }
  if (prioridad.startsWith('P3')) {
    return 'bg-amber-100 text-amber-900';
  }
  return 'bg-emerald-100 text-emerald-800';
}

function recordToExportRow(r: CheckinGuardiaRecord) {
  return {
    Fecha: formatearFecha(new Date(r.createdAt)),
    Nombres_Apellidos: r.nombresApellidos,
    DNI: r.dni,
    Edad: r.edad,
    Anio_Residencia: r.anioResidencia,
    Universidad: r.universidad,
    Especialidad: r.especialidad,
    Puntaje_Estres: r.puntajeEstres,
    Riesgo_Estres: r.riesgoEstres,
    Puntaje_Ansiedad: r.puntajeAnsiedad,
    Riesgo_Ansiedad: r.riesgoAnsiedad,
    Puntaje_Depresion: r.puntajeDepresion,
    Riesgo_Depresion: r.riesgoDepresion,
    Alerta_Riesgo_Suicida: r.alertaRiesgoSuicida ? 'SI' : 'NO',
    Riesgo_Animo: r.riesgoAnimo,
    Puntaje_Burnout: r.puntajeBurnout,
    Riesgo_Burnout: r.riesgoBurnout,
    Puntaje_Consumo: r.puntajeConsumo,
    Riesgo_Consumo: r.riesgoConsumo,
    Prioridad_Clinica: r.prioridadClinica,
    Duracion_seg: r.duracionSeg,
    PSS_1: r.pss1,
    PSS_2: r.pss2,
    PSS_3: r.pss3,
    PSS_4: r.pss4,
    GAD_1: r.gad1,
    GAD_2: r.gad2,
    PHQ_1: r.phq1,
    PHQ_2: r.phq2,
    PHQ_9: r.phq9,
    MBI_AE: r.mbiAe,
    MBI_DP: r.mbiDp,
    AUDITC_1: r.auditc1,
    AUDITC_2: r.auditc2,
    AUDITC_3: r.auditc3,
    SUST_1: r.sust1,
  };
}

export function AdminPage() {
  const [token, setToken] = useState<string>(
    () => sessionStorage.getItem(STORAGE_KEY) || '',
  );
  const [claveInput, setClaveInput] = useState('');
  const [autenticado, setAutenticado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const [registros, setRegistros] = useState<CheckinGuardiaRecord[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroPrioridad, setFiltroPrioridad] = useState('TODAS');
  const [ordenFecha, setOrdenFecha] = useState<'desc' | 'asc'>('desc');
  const [paginaActual, setPaginaActual] = useState(1);
  const [expandidoId, setExpandidoId] = useState<string | null>(null);
  const [mostrarEstadisticas, setMostrarEstadisticas] = useState(true);

  const cargarDatos = async (adminToken: string) => {
    setCargando(true);
    setError('');
    try {
      const data = await obtenerCheckinsAdmin(adminToken);
      setRegistros(data);
      setAutenticado(true);
      setToken(adminToken);
      sessionStorage.setItem(STORAGE_KEY, adminToken);
    } catch (err) {
      sessionStorage.removeItem(STORAGE_KEY);
      setAutenticado(false);
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setError('Clave de administrador incorrecta. Inténtalo nuevamente.');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudo conectar con el servidor.',
        );
      }
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      void cargarDatos(saved);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claveInput.trim()) {
      setError('Ingresa la clave de administrador.');
      return;
    }
    void cargarDatos(claveInput.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken('');
    setClaveInput('');
    setAutenticado(false);
    setRegistros([]);
  };

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const lista = registros.filter((r) => {
      if (
        filtroPrioridad !== 'TODAS' &&
        !r.prioridadClinica.startsWith(filtroPrioridad)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.nombresApellidos.toLowerCase().includes(q) ||
        r.dni.includes(q) ||
        r.especialidad.toLowerCase().includes(q) ||
        r.universidad.toLowerCase().includes(q) ||
        r.anioResidencia.toLowerCase().includes(q)
      );
    });

    return [...lista].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return ordenFecha === 'desc' ? tb - ta : ta - tb;
    });
  }, [registros, busqueda, filtroPrioridad, ordenFecha]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaSegura = Math.min(paginaActual, totalPaginas);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtroPrioridad, ordenFecha]);

  const indiceInicio = (paginaSegura - 1) * POR_PAGINA;
  const paginados = useMemo(
    () => filtrados.slice(indiceInicio, indiceInicio + POR_PAGINA),
    [filtrados, indiceInicio],
  );

  const paginasVisibles = useMemo(() => {
    if (totalPaginas <= 5) {
      return Array.from({ length: totalPaginas }, (_, i) => i + 1);
    }
    const set = new Set<number>([
      1,
      totalPaginas,
      paginaSegura,
      Math.max(1, paginaSegura - 1),
      Math.min(totalPaginas, paginaSegura + 1),
    ]);
    return Array.from(set).sort((a, b) => a - b);
  }, [totalPaginas, paginaSegura]);

  const resumen = useMemo(() => {
    const total = registros.length;
    const p1 = registros.filter((r) =>
      r.prioridadClinica.startsWith('P1'),
    ).length;
    const p2 = registros.filter((r) =>
      r.prioridadClinica.startsWith('P2'),
    ).length;
    const p3 = registros.filter((r) =>
      r.prioridadClinica.startsWith('P3'),
    ).length;
    return { total, p1, p2, p3 };
  }, [registros]);

  const exportarExcel = () => {
    if (filtrados.length === 0) return;
    const rows = filtrados.map(recordToExportRow);
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Check-in Guardia');
    const fechaHoy = fechaLimaArchivo();
    XLSX.writeFile(workbook, `checkin_guardia_registros_${fechaHoy}.xlsx`);
  };

  if (!autenticado) {
    return (
      <div className="ckg-root min-h-screen bg-slate-100 text-slate-800 flex flex-col justify-center px-4 py-12">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline"
          >
            <IconFlechaIzq className="h-4 w-4" /> Volver al Check-in
          </Link>

          <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-950 text-cyan-300">
              <IconCandado className="h-6 w-6" />
            </div>
            <h1 className="ckg-display mt-4 text-2xl font-extrabold text-slate-900">
              Panel de Administración
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Uso exclusivo del médico responsable. Ingresa la clave configurada
              en el servidor para consultar los check-ins registrados.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-key"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Clave de administrador
                </label>
                <input
                  id="admin-key"
                  type="password"
                  autoFocus
                  value={claveInput}
                  onChange={(e) => setClaveInput(e.target.value)}
                  placeholder="Ingresa la clave…"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-rose-200"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={cargando}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {cargando ? 'Validando…' : 'Ingresar al panel'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ckg-root min-h-screen overflow-x-hidden bg-slate-100 text-slate-800">
      <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-cyan-300 ring-1 ring-white/20 sm:h-11 sm:w-11">
              <IconTabla className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="ckg-display truncate text-lg font-extrabold sm:text-2xl">
                Panel Clínico · Check-in de Guardia
              </h1>
              <p className="truncate text-xs text-cyan-200">
                Hospital Nacional PNP “Luis N. Sáenz” · Registros confidenciales
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="flex-1 rounded-xl bg-white/10 px-3 py-2 text-center text-xs font-medium text-white ring-1 ring-white/20 hover:bg-white/20 sm:flex-none sm:px-3.5 sm:text-sm"
            >
              Ir al test
            </Link>
            <button
              type="button"
              onClick={() => void cargarDatos(token)}
              disabled={cargando}
              className="flex-1 rounded-xl bg-white/10 px-3 py-2 text-center text-xs font-medium text-white ring-1 ring-white/20 hover:bg-white/20 sm:flex-none sm:px-3.5 sm:text-sm cursor-pointer"
            >
              {cargando ? 'Actualizando…' : 'Actualizar'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-rose-700 sm:flex-none sm:px-3.5 sm:text-sm cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-6">
        {/* Tarjetas resumen */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
            <p className="text-xs font-semibold text-slate-500">
              Total check-ins
            </p>
            <p className="ckg-display mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {resumen.total}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50 p-4 shadow-sm ring-1 ring-rose-200 sm:p-5">
            <p className="text-xs font-semibold text-rose-700">
              P1 · Urgente (Ítem 9+)
            </p>
            <p className="ckg-display mt-1 text-2xl font-extrabold text-rose-700 sm:text-3xl">
              {resumen.p1}
            </p>
          </div>
          <div className="rounded-2xl bg-orange-50 p-4 shadow-sm ring-1 ring-orange-200 sm:p-5">
            <p className="text-xs font-semibold text-orange-800">
              P2 · Prioridad Alta
            </p>
            <p className="ckg-display mt-1 text-2xl font-extrabold text-orange-800 sm:text-3xl">
              {resumen.p2}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4 shadow-sm ring-1 ring-amber-200 sm:p-5">
            <p className="text-xs font-semibold text-amber-800">
              P3 · Seguimiento Moderado
            </p>
            <p className="ckg-display mt-1 text-2xl font-extrabold text-amber-800 sm:text-3xl">
              {resumen.p3}
            </p>
          </div>
        </section>

        {/* Controles y exportación */}
        <section className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, DNI, especialidad o universidad…"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100 sm:max-w-sm"
            />
            <select
              value={filtroPrioridad}
              onChange={(e) => setFiltroPrioridad(e.target.value)}
              aria-label="Filtrar por prioridad"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-sky-500"
            >
              <option value="TODAS">Todas las prioridades</option>
              <option value="P1">P1 · Urgente (Ítem 9+)</option>
              <option value="P2">P2 · Alta</option>
              <option value="P3">P3 · Moderada</option>
              <option value="P4">P4 · Baja</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMostrarEstadisticas((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
            >
              {mostrarEstadisticas ? 'Ocultar estadísticas' : 'Ver estadísticas'}
            </button>
          </div>
        </section>

        {/* Cuadros estadísticos */}
        {mostrarEstadisticas && filtrados.length > 0 && (
          <AdminEstadisticas
            registros={filtrados}
            totalSinFiltro={registros.length}
          />
        )}

        {/* Tabla de registros */}
        <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="ckg-display text-base font-bold text-slate-900">
                Registros de Check-in
              </h2>
              <p className="text-xs text-slate-500">
                Mostrando {filtrados.length} de {registros.length} registro
                {registros.length === 1 ? '' : 's'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setOrdenFecha((prev) => (prev === 'desc' ? 'asc' : 'desc'))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
              >
                Fecha {ordenFecha === 'desc' ? '↓ DESC' : '↑ ASC'}
              </button>
              <button
                type="button"
                onClick={() => imprimirTabla(filtrados)}
                disabled={filtrados.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:px-3.5 cursor-pointer"
              >
                <IconImpresora className="h-4 w-4" /> Imprimir tabla
              </button>
              <button
                type="button"
                onClick={() => exportarTablaPdf(filtrados)}
                disabled={filtrados.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50 sm:px-3.5 cursor-pointer"
              >
                <IconPdf className="h-4 w-4" /> Exportar PDF
              </button>
              <button
                type="button"
                onClick={exportarExcel}
                disabled={filtrados.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 sm:px-3.5 cursor-pointer"
              >
                <IconDescargar className="h-4 w-4" /> Exportar Excel
              </button>
            </div>
          </div>

          {filtrados.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              {registros.length === 0
                ? 'Aún no hay check-ins registrados en la base de datos.'
                : 'No se encontraron registros que coincidan con el filtro aplicado.'}
            </div>
          ) : (
            <>
              {/* Vista tarjetas para móviles y tabletas (< lg) */}
              <div className="divide-y divide-slate-200 lg:hidden">
                {paginados.map((r, idx) => {
                  const abierto = expandidoId === r.id;
                  const numeroFila = indiceInicio + idx + 1;
                  return (
                    <article key={r.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-100 px-1.5 font-mono text-xs font-bold text-slate-600">
                            #{numeroFila}
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {formatearFecha(new Date(r.createdAt))}
                          </span>
                        </div>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${prioridadBadge(r.prioridadClinica)}`}
                        >
                          {r.prioridadClinica}
                        </span>
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {r.nombresApellidos}
                        </p>
                        <p className="text-xs text-slate-500">
                          DNI {r.dni} · {r.edad} años · {r.anioResidencia}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-700">
                          {r.especialidad}
                        </p>
                        <p className="text-xs text-slate-500">{r.universidad}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-xs sm:grid-cols-5">
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-1.5 sm:flex-col sm:items-center sm:gap-1">
                          <span className="text-[11px] text-slate-500">Estrés</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RIESGO_BADGE[r.riesgoEstres]}`}
                          >
                            {r.puntajeEstres}/16
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-1.5 sm:flex-col sm:items-center sm:gap-1">
                          <span className="text-[11px] text-slate-500">Ansiedad</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RIESGO_BADGE[r.riesgoAnsiedad]}`}
                          >
                            {r.puntajeAnsiedad}/6
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-1.5 sm:flex-col sm:items-center sm:gap-1">
                          <span className="text-[11px] text-slate-500">Ánimo</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RIESGO_BADGE[r.riesgoAnimo]}`}
                          >
                            {r.puntajeDepresion}/6
                            {r.alertaRiesgoSuicida ? ' · Í9+' : ''}
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-1.5 sm:flex-col sm:items-center sm:gap-1">
                          <span className="text-[11px] text-slate-500">Burnout</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RIESGO_BADGE[r.riesgoBurnout]}`}
                          >
                            {r.puntajeBurnout}/12
                          </span>
                        </div>
                        <div className="col-span-2 flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-1.5 sm:col-span-1 sm:flex-col sm:items-center sm:gap-1">
                          <span className="text-[11px] text-slate-500">Consumo</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RIESGO_BADGE[r.riesgoConsumo]}`}
                          >
                            {r.puntajeConsumo}/12
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => imprimirRegistro(r)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <IconImpresora className="h-3.5 w-3.5" /> Imprimir
                        </button>
                        <button
                          type="button"
                          onClick={() => exportarRegistroPdf(r)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 cursor-pointer"
                        >
                          <IconPdf className="h-3.5 w-3.5" /> PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandidoId(abierto ? null : r.id)}
                          className="inline-flex flex-1 items-center justify-center rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100 cursor-pointer"
                        >
                          {abierto ? 'Ocultar ítems' : 'Ver ítems'}
                        </button>
                      </div>

                      {abierto && (
                        <div className="grid gap-2 rounded-2xl bg-slate-50 p-3 text-xs sm:grid-cols-2">
                          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200">
                            <p className="font-bold text-sky-700">PSS-4 (Estrés)</p>
                            <p className="mt-0.5 font-mono text-slate-700">
                              P1:{r.pss1} · P2:{r.pss2} · P3:{r.pss3} · P4:{r.pss4}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200">
                            <p className="font-bold text-cyan-700">GAD-2 (Ansiedad)</p>
                            <p className="mt-0.5 font-mono text-slate-700">
                              G1:{r.gad1} · G2:{r.gad2}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200">
                            <p className="font-bold text-indigo-700">PHQ-2 + Ítem 9</p>
                            <p className="mt-0.5 font-mono text-slate-700">
                              PHQ1:{r.phq1} · PHQ2:{r.phq2} ·{' '}
                              <span className={r.phq9 > 0 ? 'font-bold text-rose-700' : ''}>
                                Í9:{r.phq9}
                              </span>
                            </p>
                          </div>
                          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200">
                            <p className="font-bold text-blue-700">MBI-2 (Burnout)</p>
                            <p className="mt-0.5 font-mono text-slate-700">
                              AE:{r.mbiAe}/6 · DP:{r.mbiDp}/6
                            </p>
                          </div>
                          <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200 sm:col-span-2">
                            <p className="font-bold text-teal-700">AUDIT-C + SUST</p>
                            <p className="mt-0.5 font-mono text-slate-700">
                              A1:{r.auditc1} · A2:{r.auditc2} · A3:{r.auditc3} · S1:{r.sust1}
                            </p>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Vista tabla para pantallas grandes (lg+) */}
              <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="w-12 px-3 py-3.5 text-center">#</th>
                    <th className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOrdenFecha((prev) =>
                            prev === 'desc' ? 'asc' : 'desc',
                          )
                        }
                        title={
                          ordenFecha === 'desc'
                            ? 'Ordenado del más reciente al más antiguo (clic para ascendente)'
                            : 'Ordenado del más antiguo al más reciente (clic para descendente)'
                        }
                        className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide text-slate-600 hover:text-blue-700 cursor-pointer"
                      >
                        <span>Fecha</span>
                        <span className="inline-flex items-center rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                          {ordenFecha === 'desc' ? '↓ DESC' : '↑ ASC'}
                        </span>
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Residente</th>
                    <th className="px-4 py-3.5">Especialidad</th>
                    <th className="px-3 py-3.5 text-center">Estrés</th>
                    <th className="px-3 py-3.5 text-center">Ansiedad</th>
                    <th className="px-3 py-3.5 text-center">Ánimo</th>
                    <th className="px-3 py-3.5 text-center">Burnout</th>
                    <th className="px-3 py-3.5 text-center">Consumo</th>
                    <th className="px-4 py-3.5">Prioridad</th>
                    <th className="px-4 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginados.map((r, idx) => {
                    const abierto = expandidoId === r.id;
                    const numeroFila = indiceInicio + idx + 1;
                    return (
                      <Fragment key={r.id}>
                        <tr className="hover:bg-slate-50/70">
                          <td className="whitespace-nowrap px-3 py-3.5 text-center font-mono text-xs font-semibold text-slate-500">
                            {numeroFila}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-600">
                            {formatearFecha(new Date(r.createdAt))}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900">
                              {r.nombresApellidos}
                            </p>
                            <p className="text-xs text-slate-500">
                              DNI {r.dni} · {r.edad} años · {r.anioResidencia}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-slate-800">
                              {r.especialidad}
                            </p>
                            <p className="max-w-xs truncate text-xs text-slate-500">
                              {r.universidad}
                            </p>
                          </td>
                          <td className="px-3 py-3.5 text-center">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${RIESGO_BADGE[r.riesgoEstres]}`}
                            >
                              {r.puntajeEstres}/16
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-center">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${RIESGO_BADGE[r.riesgoAnsiedad]}`}
                            >
                              {r.puntajeAnsiedad}/6
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-center">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${RIESGO_BADGE[r.riesgoAnimo]}`}
                            >
                              {r.puntajeDepresion}/6
                              {r.alertaRiesgoSuicida ? ' · Í9+' : ''}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-center">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${RIESGO_BADGE[r.riesgoBurnout]}`}
                            >
                              {r.puntajeBurnout}/12
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-center">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${RIESGO_BADGE[r.riesgoConsumo]}`}
                            >
                              {r.puntajeConsumo}/12
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${prioridadBadge(r.prioridadClinica)}`}
                            >
                              {r.prioridadClinica}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => imprimirRegistro(r)}
                                title="Imprimir reporte del residente"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <IconImpresora className="h-3.5 w-3.5" />
                                <span className="hidden xl:inline">Imprimir</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => exportarRegistroPdf(r)}
                                title="Exportar reporte en PDF"
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 cursor-pointer"
                              >
                                <IconPdf className="h-3.5 w-3.5" />
                                <span>PDF</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandidoId(abierto ? null : r.id)
                                }
                                className="rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                              >
                                {abierto ? 'Ocultar' : 'Ítems'}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {abierto && (
                          <tr className="bg-slate-50">
                            <td colSpan={11} className="px-4 py-4">
                              <div className="grid gap-3 text-xs sm:grid-cols-5">
                                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                                  <p className="font-bold text-sky-700">
                                    PSS-4 (Estrés)
                                  </p>
                                  <p className="mt-1 font-mono text-slate-700">
                                    P1:{r.pss1} · P2:{r.pss2} · P3:{r.pss3} · P4:
                                    {r.pss4}
                                  </p>
                                </div>
                                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                                  <p className="font-bold text-cyan-700">
                                    GAD-2 (Ansiedad)
                                  </p>
                                  <p className="mt-1 font-mono text-slate-700">
                                    G1:{r.gad1} · G2:{r.gad2}
                                  </p>
                                </div>
                                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                                  <p className="font-bold text-indigo-700">
                                    PHQ-2 + Ítem 9
                                  </p>
                                  <p className="mt-1 font-mono text-slate-700">
                                    PHQ1:{r.phq1} · PHQ2:{r.phq2} ·{' '}
                                    <span
                                      className={
                                        r.phq9 > 0
                                          ? 'font-bold text-rose-700'
                                          : ''
                                      }
                                    >
                                      Í9:{r.phq9}
                                    </span>
                                  </p>
                                </div>
                                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                                  <p className="font-bold text-blue-700">
                                    MBI-2 (Burnout)
                                  </p>
                                  <p className="mt-1 font-mono text-slate-700">
                                    AE:{r.mbiAe}/6 · DP:{r.mbiDp}/6
                                  </p>
                                </div>
                                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                                  <p className="font-bold text-teal-700">
                                    AUDIT-C + SUST
                                  </p>
                                  <p className="mt-1 font-mono text-slate-700">
                                    A1:{r.auditc1} · A2:{r.auditc2} · A3:
                                    {r.auditc3} · S1:{r.sust1}
                                  </p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </>
          )}

          {filtrados.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-xs sm:flex-row sm:px-5">
              <p className="text-center text-slate-600 sm:text-left">
                Mostrando{' '}
                <strong className="font-semibold text-slate-900">
                  {indiceInicio + 1}–
                  {Math.min(indiceInicio + POR_PAGINA, filtrados.length)}
                </strong>{' '}
                de{' '}
                <strong className="font-semibold text-slate-900">
                  {filtrados.length}
                </strong>{' '}
                registro{filtrados.length === 1 ? '' : 's'} · Página{' '}
                <strong className="font-semibold text-slate-900">
                  {paginaSegura}
                </strong>{' '}
                de {totalPaginas}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                  disabled={paginaSegura <= 1}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  Anterior
                </button>
                {paginasVisibles.map((num, idx) => {
                  const anterior = paginasVisibles[idx - 1];
                  const mostrarPuntos = anterior && num - anterior > 1;
                  return (
                    <Fragment key={num}>
                      {mostrarPuntos && (
                        <span className="px-1 text-slate-400">…</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setPaginaActual(num)}
                        className={`min-w-8 rounded-lg px-2.5 py-1.5 font-semibold transition cursor-pointer ${
                          num === paginaSegura
                            ? 'bg-blue-700 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {num}
                      </button>
                    </Fragment>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setPaginaActual((p) => Math.min(totalPaginas, p + 1))
                  }
                  disabled={paginaSegura >= totalPaginas}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
