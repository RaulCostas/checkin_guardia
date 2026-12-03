import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import drJhasmanyFoto from '../assets/dr-jhasmany.jpg';
import { BarraProgreso } from '../components/BarraProgreso';
import { Bienvenida } from '../components/Bienvenida';
import { Interludio } from '../components/Interludio';
import { PreguntaCard } from '../components/PreguntaCard';
import { Registro } from '../components/Registro';
import { Resultados } from '../components/Resultados';
import {
  FORM_INICIAL,
  NIVELES,
  PREGUNTAS,
  TOTAL_PREGUNTAS,
} from '../data/checkinData';
import { guardarCheckin } from '../services/api';
import type {
  EstadoEnvio,
  FormResidente,
  RespuestasMap,
} from '../types/checkin';
import {
  calcularBienestar,
  construirPayloadApi,
  construirRegistroCsv,
  debeSaltarPregunta,
} from '../utils/scoring';

type Pantalla =
  | 'bienvenida'
  | 'registro'
  | 'juego'
  | 'interludio'
  | 'resultados';

export function CheckinPage() {
  const [pantalla, setPantalla] = useState<Pantalla>('bienvenida');
  const [foto, setFoto] = useState<string | null>(drJhasmanyFoto);
  const [form, setForm] = useState<FormResidente>(FORM_INICIAL);
  const [consent, setConsent] = useState(false);

  const [respuestas, setRespuestas] = useState<RespuestasMap>({});
  const [idxPregunta, setIdxPregunta] = useState(0);
  const [completados, setCompletados] = useState<Record<number, boolean>>({});
  const [nivelInterludio, setNivelInterludio] = useState(0);

  const [inicioMs, setInicioMs] = useState<number | null>(null);
  const [finMs, setFinMs] = useState<number | null>(null);
  const [ahoraMs, setAhoraMs] = useState(Date.now());

  const [envio, setEnvio] = useState<EstadoEnvio>('idle');
  const [errorEnvio, setErrorEnvio] = useState('');

  const bloqueadoRef = useRef(false);
  const enviadoAutoRef = useRef(false);

  useEffect(() => {
    if (pantalla !== 'juego' && pantalla !== 'interludio') return;
    const id = window.setInterval(() => setAhoraMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [pantalla]);

  useEffect(() => {
    try {
      window.scrollTo({ top: 0 });
    } catch {
      // ignore
    }
  }, [pantalla, nivelInterludio, idxPregunta]);

  const resultado = useMemo(
    () => (finMs ? calcularBienestar(respuestas) : null),
    [finMs, respuestas],
  );

  const duracionSeg =
    finMs && inicioMs ? Math.max(0, Math.round((finMs - inicioMs) / 1000)) : 0;

  const registroCsv = useMemo(
    () =>
      resultado && finMs
        ? construirRegistroCsv(
            form,
            resultado,
            respuestas,
            new Date(finMs),
            duracionSeg,
          )
        : null,
    [resultado, form, respuestas, finMs, duracionSeg],
  );

  const enviarAlServidor = useCallback(async () => {
    setEnvio('enviando');
    setErrorEnvio('');
    try {
      const payload = construirPayloadApi(form, respuestas, duracionSeg);
      await guardarCheckin(payload);
      setEnvio('ok');
    } catch (err) {
      setEnvio('error');
      setErrorEnvio(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el registro en el servidor.',
      );
    }
  }, [form, respuestas, duracionSeg]);

  useEffect(() => {
    if (pantalla === 'resultados' && resultado && !enviadoAutoRef.current) {
      enviadoAutoRef.current = true;
      void enviarAlServidor();
    }
  }, [pantalla, resultado, enviarAlServidor]);

  const iniciarCheckin = () => {
    setRespuestas({});
    setIdxPregunta(0);
    setCompletados({});
    setFinMs(null);
    setInicioMs(Date.now());
    setAhoraMs(Date.now());
    setEnvio('idle');
    setErrorEnvio('');
    enviadoAutoRef.current = false;
    setPantalla('juego');
  };

  const responder = useCallback(
    (valor: number) => {
      if (bloqueadoRef.current) return;
      bloqueadoRef.current = true;

      const actual = PREGUNTAS[idxPregunta];
      const nuevas: RespuestasMap = { ...respuestas, [actual.id]: valor };

      if (
        actual.id === 'AUDITC_1' &&
        valor > 0 &&
        respuestas.AUDITC_1 === 0
      ) {
        delete nuevas.AUDITC_2;
        delete nuevas.AUDITC_3;
      }

      PREGUNTAS.forEach((p) => {
        if (debeSaltarPregunta(p.id, nuevas)) {
          nuevas[p.id] = 0;
        }
      });

      setRespuestas(nuevas);

      window.setTimeout(() => {
        bloqueadoRef.current = false;
        let siguiente = idxPregunta + 1;
        while (
          siguiente < TOTAL_PREGUNTAS &&
          debeSaltarPregunta(PREGUNTAS[siguiente].id, nuevas)
        ) {
          siguiente++;
        }

        if (
          siguiente >= TOTAL_PREGUNTAS ||
          PREGUNTAS[siguiente].l !== actual.l
        ) {
          setCompletados((prev) => ({ ...prev, [actual.l]: true }));
          setNivelInterludio(actual.l);
          if (siguiente >= TOTAL_PREGUNTAS) {
            setFinMs(Date.now());
          }
          setPantalla('interludio');
          if (siguiente < TOTAL_PREGUNTAS) {
            setIdxPregunta(siguiente);
          }
        } else {
          setIdxPregunta(siguiente);
        }
      }, 260);
    },
    [idxPregunta, respuestas],
  );

  const volverPregunta = () => {
    let anterior = idxPregunta - 1;
    while (anterior > 0 && debeSaltarPregunta(PREGUNTAS[anterior].id, respuestas)) {
      anterior--;
    }
    if (anterior < 0) return;
    setCompletados((prev) => {
      const next = { ...prev };
      delete next[PREGUNTAS[anterior].l];
      return next;
    });
    setIdxPregunta(anterior);
  };

  const continuarDesdeInterludio = () => {
    if (nivelInterludio === NIVELES.length - 1) {
      setPantalla('resultados');
    } else {
      setPantalla('juego');
    }
  };

  const reiniciar = () => {
    setForm(FORM_INICIAL);
    setConsent(false);
    setRespuestas({});
    setIdxPregunta(0);
    setCompletados({});
    setInicioMs(null);
    setFinMs(null);
    setEnvio('idle');
    setErrorEnvio('');
    enviadoAutoRef.current = false;
    setPantalla('bienvenida');
  };

  const respondidas = PREGUNTAS.filter(
    (p) => respuestas[p.id] !== undefined,
  ).length;

  const segundos = inicioMs
    ? Math.max(0, Math.round(((finMs || ahoraMs) - inicioMs) / 1000))
    : 0;

  return (
    <div className="ckg-root min-h-screen overflow-x-hidden bg-slate-100 text-slate-800 flex flex-col">
      {(pantalla === 'juego' || pantalla === 'interludio') && (
        <BarraProgreso
          respondidas={respondidas}
          nivelActual={PREGUNTAS[idxPregunta].l}
          completados={completados}
          segundos={segundos}
        />
      )}

      <main className="flex-1 pb-12">
        {pantalla === 'bienvenida' && (
          <Bienvenida
            foto={foto}
            setFoto={setFoto}
            onContinuar={() => setPantalla('registro')}
          />
        )}

        {pantalla === 'registro' && (
          <Registro
            form={form}
            setForm={setForm}
            consent={consent}
            setConsent={setConsent}
            onVolver={() => setPantalla('bienvenida')}
            onIniciar={iniciarCheckin}
          />
        )}

        {pantalla === 'juego' && (
          <PreguntaCard
            idx={idxPregunta}
            respuestas={respuestas}
            onResponder={responder}
            onAtras={volverPregunta}
          />
        )}

        {pantalla === 'interludio' && (
          <Interludio
            nivelIdx={nivelInterludio}
            item9Positivo={(respuestas.PHQ_9 ?? 0) > 0}
            onContinuar={continuarDesdeInterludio}
          />
        )}

        {pantalla === 'resultados' && resultado && registroCsv && (
          <Resultados
            res={resultado}
            registro={registroCsv}
            duracionSeg={duracionSeg}
            envio={envio}
            errorEnvio={errorEnvio}
            onReenviar={enviarAlServidor}
            onNuevo={reiniciar}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-center text-xs leading-relaxed text-slate-500">
        Check-in de Guardia · Hospital Nacional PNP “Luis N. Sáenz” ·
        Herramienta de tamizaje: no reemplaza una evaluación clínica.
        <br />
        Escalas: PSS-4 (Cohen), GAD-2 y PHQ-2/ítem 9 (Kroenke, Spitzer), MBI
        ítems únicos (West et al.), AUDIT-C (OMS).
        <div className="mt-2">
          <Link
            to="/admin"
            className="font-medium text-slate-400 hover:text-blue-700 hover:underline"
          >
            Acceso administrador
          </Link>
        </div>
      </footer>
    </div>
  );
}
