import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  OPCIONES_AUDITC_1,
  OPCIONES_AUDITC_2,
  OPCIONES_AUDITC_3,
  OPCIONES_DIAS,
  OPCIONES_MBI,
  OPCIONES_PSS,
} from '../data/checkinData';
import type { CheckinGuardiaRecord } from '../types/checkin';
import { fechaLimaArchivo, formatearFecha, pad2 } from './scoring';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function riesgoColorRgb(riesgo: string): [number, number, number] {
  if (riesgo === 'Alto') return [190, 18, 60];
  if (riesgo === 'Moderado') return [180, 83, 9];
  return [4, 120, 87];
}

function riesgoColorCss(riesgo: string): string {
  if (riesgo === 'Alto') return '#be123c';
  if (riesgo === 'Moderado') return '#b45309';
  return '#047857';
}

function textoOpcion(opciones: { v: number; t: string }[], v: number): string {
  return opciones[v]?.t ?? String(v);
}

/**
 * Abre el cuadro de diálogo de impresión del navegador usando un iframe oculto
 * (evita bloqueadores de ventanas emergentes y garantiza que print() se ejecute siempre).
 */
function imprimirHtmlEnIframe(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    iframe.remove();
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  const limpiar = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 300);
  };

  win.addEventListener('afterprint', limpiar, { once: true });

  window.setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      window.print();
    }
  }, 150);
}

/**
 * Descarga un reporte clínico individual en formato PDF para un residente.
 */
export function exportarRegistroPdf(r: CheckinGuardiaRecord): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const fechaStr = formatearFecha(new Date(r.createdAt));

  // Encabezado azul hospitalario
  doc.setFillColor(23, 37, 84);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Check-in de Guardia — Reporte de Tamizaje', 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(165, 243, 252);
  doc.text(
    'Hospital Nacional PNP "Luis N. Sáenz" · Residentado Médico · Confidencial (Ley N.° 29733)',
    14,
    21,
  );
  doc.text(`Fecha de registro: ${fechaStr}`, 14, 27);

  // Datos del residente
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Identificación del residente', 14, 42);

  autoTable(doc, {
    startY: 45,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 42 },
      2: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 38 },
    },
    body: [
      ['Nombres y apellidos', r.nombresApellidos, 'DNI', r.dni],
      [
        'Edad / Año',
        `${r.edad} años · ${r.anioResidencia}`,
        'Duración',
        `${Math.floor(r.duracionSeg / 60)} min ${pad2(r.duracionSeg % 60)} s`,
      ],
      ['Especialidad', r.especialidad, 'Prioridad clínica', r.prioridadClinica],
      ['Universidad', r.universidad, 'Alerta Ítem 9', r.alertaRiesgoSuicida ? 'SÍ (Positivo)' : 'No'],
    ],
  });

  // Resumen por dimensiones
  const yDims = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 95;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Resultados por dimensión clínica', 14, yDims + 10);

  autoTable(doc, {
    startY: yDims + 13,
    head: [['Dimensión', 'Escala', 'Puntaje', 'Nivel de riesgo', 'Detalle']],
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    body: [
      ['Estrés percibido', 'PSS-4', `${r.puntajeEstres} / 16`, r.riesgoEstres, `P1:${r.pss1} P2:${r.pss2} P3:${r.pss3} P4:${r.pss4}`],
      ['Ansiedad', 'GAD-2', `${r.puntajeAnsiedad} / 6`, r.riesgoAnsiedad, `G1:${r.gad1} G2:${r.gad2}`],
      [
        'Ánimo y seguridad',
        'PHQ-2 + Í9',
        `${r.puntajeDepresion} / 6`,
        r.riesgoAnimo,
        `PHQ-2: ${r.riesgoDepresion} · Ítem 9: ${textoOpcion(OPCIONES_DIAS, r.phq9)}`,
      ],
      ['Batería profesional', 'MBI-2', `${r.puntajeBurnout} / 12`, r.riesgoBurnout, `Agotamiento ${r.mbiAe}/6 · Despers. ${r.mbiDp}/6`],
      [
        'Hábitos y consumo',
        'AUDIT-C + SUST',
        `${r.puntajeConsumo} / 12`,
        r.riesgoConsumo,
        `Automedicación/sust.: ${textoOpcion(OPCIONES_DIAS, r.sust1)}`,
      ],
    ],
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 3) {
        data.cell.styles.textColor = riesgoColorRgb(String(data.cell.raw));
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  // Respuestas ítem por ítem
  const yItems = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 155;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Detalle de respuestas (15 ítems)', 14, yItems + 10);

  autoTable(doc, {
    startY: yItems + 13,
    head: [['Ítem', 'Escala', 'Valor', 'Respuesta seleccionada']],
    headStyles: { fillColor: [51, 65, 85], textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8, cellPadding: 2 },
    body: [
      ['PSS_1', 'PSS-4', r.pss1, textoOpcion(OPCIONES_PSS, r.pss1)],
      ['PSS_2 (inv)', 'PSS-4', r.pss2, textoOpcion(OPCIONES_PSS, r.pss2)],
      ['PSS_3 (inv)', 'PSS-4', r.pss3, textoOpcion(OPCIONES_PSS, r.pss3)],
      ['PSS_4', 'PSS-4', r.pss4, textoOpcion(OPCIONES_PSS, r.pss4)],
      ['GAD_1', 'GAD-2', r.gad1, textoOpcion(OPCIONES_DIAS, r.gad1)],
      ['GAD_2', 'GAD-2', r.gad2, textoOpcion(OPCIONES_DIAS, r.gad2)],
      ['PHQ_1', 'PHQ-2', r.phq1, textoOpcion(OPCIONES_DIAS, r.phq1)],
      ['PHQ_2', 'PHQ-2', r.phq2, textoOpcion(OPCIONES_DIAS, r.phq2)],
      ['PHQ_9 (Ítem 9)', 'PHQ-9', r.phq9, textoOpcion(OPCIONES_DIAS, r.phq9)],
      ['MBI_AE', 'MBI-2', r.mbiAe, textoOpcion(OPCIONES_MBI, r.mbiAe)],
      ['MBI_DP', 'MBI-2', r.mbiDp, textoOpcion(OPCIONES_MBI, r.mbiDp)],
      ['AUDITC_1', 'AUDIT-C', r.auditc1, textoOpcion(OPCIONES_AUDITC_1, r.auditc1)],
      ['AUDITC_2', 'AUDIT-C', r.auditc2, r.auditc1 === 0 ? 'Omitido (no consume)' : textoOpcion(OPCIONES_AUDITC_2, r.auditc2)],
      ['AUDITC_3', 'AUDIT-C', r.auditc3, r.auditc1 === 0 ? 'Omitido (no consume)' : textoOpcion(OPCIONES_AUDITC_3, r.auditc3)],
      ['SUST_1', 'Sustancias', r.sust1, textoOpcion(OPCIONES_DIAS, r.sust1)],
    ],
  });

  // Pie de página
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Documento confidencial de tamizaje · No reemplaza una evaluación clínica · Dr. Jhasmany Ricardo Ojeda Cardona',
    14,
    pageHeight - 8,
  );

  doc.save(`checkin_guardia_${r.dni}_${fechaStr.slice(0, 10)}.pdf`);
}

/**
 * Descarga un reporte PDF horizontal con exactamente las mismas columnas que al imprimir la tabla.
 */
export function exportarTablaPdf(registros: CheckinGuardiaRecord[]): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const fechaHoy = formatearFecha(new Date());

  doc.setFillColor(23, 37, 84);
  doc.rect(0, 0, 297, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Check-in de Guardia — Listado de Registros', 14, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(165, 243, 252);
  doc.text(
    `Hospital Nacional PNP "Luis N. Sáenz" · Generado: ${fechaHoy} · Total registros: ${registros.length}`,
    14,
    20,
  );

  autoTable(doc, {
    startY: 32,
    head: [
      [
        'Fecha',
        'Residente',
        'Especialidad / Universidad',
        'Estrés',
        'Ansiedad',
        'Ánimo',
        'Burnout',
        'Consumo',
        'Prioridad',
      ],
    ],
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2.2, valign: 'top' },
    columnStyles: {
      0: { cellWidth: 26 },
      1: { cellWidth: 48 },
      2: { cellWidth: 52 },
      8: { fontStyle: 'bold' },
    },
    body: registros.map((r) => [
      formatearFecha(new Date(r.createdAt)),
      `${r.nombresApellidos}\nDNI ${r.dni} · ${r.edad}a · ${r.anioResidencia}`,
      `${r.especialidad}\n${r.universidad}`,
      `${r.puntajeEstres}/16 (${r.riesgoEstres})`,
      `${r.puntajeAnsiedad}/6 (${r.riesgoAnsiedad})`,
      `${r.puntajeDepresion}/6 (${r.riesgoAnimo})${r.alertaRiesgoSuicida ? ' Í9+' : ''}`,
      `${r.puntajeBurnout}/12 (${r.riesgoBurnout})`,
      `${r.puntajeConsumo}/12 (${r.riesgoConsumo})`,
      r.prioridadClinica,
    ]),
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index >= 3 && data.column.index <= 7) {
        const texto = String(data.cell.raw);
        if (texto.includes('(Alto)')) {
          data.cell.styles.textColor = [190, 18, 60];
          data.cell.styles.fontStyle = 'bold';
        } else if (texto.includes('(Moderado)')) {
          data.cell.styles.textColor = [180, 83, 9];
          data.cell.styles.fontStyle = 'bold';
        } else if (texto.includes('(Bajo)')) {
          data.cell.styles.textColor = [4, 120, 87];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  doc.save(`checkin_guardia_listado_${fechaLimaArchivo()}.pdf`);
}

/**
 * Abre directamente el cuadro de diálogo de impresión para un registro individual.
 */
export function imprimirRegistro(r: CheckinGuardiaRecord): void {
  const fechaStr = formatearFecha(new Date(r.createdAt));

  const itemsDetalle: [string, string, number, string][] = [
    ['PSS_1', 'PSS-4', r.pss1, textoOpcion(OPCIONES_PSS, r.pss1)],
    ['PSS_2 (inv)', 'PSS-4', r.pss2, textoOpcion(OPCIONES_PSS, r.pss2)],
    ['PSS_3 (inv)', 'PSS-4', r.pss3, textoOpcion(OPCIONES_PSS, r.pss3)],
    ['PSS_4', 'PSS-4', r.pss4, textoOpcion(OPCIONES_PSS, r.pss4)],
    ['GAD_1', 'GAD-2', r.gad1, textoOpcion(OPCIONES_DIAS, r.gad1)],
    ['GAD_2', 'GAD-2', r.gad2, textoOpcion(OPCIONES_DIAS, r.gad2)],
    ['PHQ_1', 'PHQ-2', r.phq1, textoOpcion(OPCIONES_DIAS, r.phq1)],
    ['PHQ_2', 'PHQ-2', r.phq2, textoOpcion(OPCIONES_DIAS, r.phq2)],
    ['PHQ_9 (Ítem 9)', 'PHQ-9', r.phq9, textoOpcion(OPCIONES_DIAS, r.phq9)],
    ['MBI_AE', 'MBI-2', r.mbiAe, textoOpcion(OPCIONES_MBI, r.mbiAe)],
    ['MBI_DP', 'MBI-2', r.mbiDp, textoOpcion(OPCIONES_MBI, r.mbiDp)],
    ['AUDITC_1', 'AUDIT-C', r.auditc1, textoOpcion(OPCIONES_AUDITC_1, r.auditc1)],
    [
      'AUDITC_2',
      'AUDIT-C',
      r.auditc2,
      r.auditc1 === 0
        ? 'Omitido (no consume)'
        : textoOpcion(OPCIONES_AUDITC_2, r.auditc2),
    ],
    [
      'AUDITC_3',
      'AUDIT-C',
      r.auditc3,
      r.auditc1 === 0
        ? 'Omitido (no consume)'
        : textoOpcion(OPCIONES_AUDITC_3, r.auditc3),
    ],
    ['SUST_1', 'Sustancias', r.sust1, textoOpcion(OPCIONES_DIAS, r.sust1)],
  ];

  const filasItemsHtml = itemsDetalle
    .map(
      ([codigo, escala, valor, texto]) =>
        `<tr>
          <td><strong>${escapeHtml(codigo)}</strong></td>
          <td>${escapeHtml(escala)}</td>
          <td style="text-align:center">${valor}</td>
          <td>${escapeHtml(texto)}</td>
        </tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Check-in de Guardia - ${escapeHtml(r.nombresApellidos)}</title>
  <style>
    @page { size: portrait; margin: 10mm; }
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 16px; font-size: 11px; }
    .header { background: #172554; color: #fff; padding: 14px 18px; border-radius: 10px; }
    .header h1 { margin: 0; font-size: 16px; }
    .header p { margin: 4px 0 0; color: #a5f3fc; font-size: 10.5px; }
    h2 { font-size: 12px; margin: 14px 0 6px; color: #1e3a8a; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
    table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    th, td { border: 1px solid #cbd5e1; padding: 4.5px 7px; text-align: left; }
    th { background: #f8fafc; font-weight: 600; color: #334155; }
    thead th { background: #1e3a8a; color: #fff; font-size: 10px; }
    .items-head th { background: #334155; color: #fff; font-size: 10px; }
    .badge { font-weight: 700; }
    .footer { margin-top: 16px; font-size: 9.5px; color: #64748b; text-align: center; }
    @media print {
      body { margin: 0; }
      .header, thead th, .items-head th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Check-in de Guardia — Reporte de Tamizaje</h1>
    <p>Hospital Nacional PNP "Luis N. Sáenz" · Residentado Médico · Confidencial (Ley N.° 29733) · Fecha: ${escapeHtml(fechaStr)}</p>
  </div>

  <h2>1. Identificación del residente</h2>
  <table>
    <tr><th>Nombres y apellidos</th><td>${escapeHtml(r.nombresApellidos)}</td><th>DNI</th><td>${escapeHtml(r.dni)}</td></tr>
    <tr><th>Edad / Año</th><td>${r.edad} años · ${escapeHtml(r.anioResidencia)}</td><th>Duración</th><td>${Math.floor(r.duracionSeg / 60)} min ${pad2(r.duracionSeg % 60)} s</td></tr>
    <tr><th>Especialidad</th><td>${escapeHtml(r.especialidad)}</td><th>Prioridad clínica</th><td><strong>${escapeHtml(r.prioridadClinica)}</strong></td></tr>
    <tr><th>Universidad</th><td>${escapeHtml(r.universidad)}</td><th>Alerta Ítem 9</th><td><strong style="color:${r.alertaRiesgoSuicida ? '#be123c' : '#047857'}">${r.alertaRiesgoSuicida ? 'SÍ (Positivo)' : 'No'}</strong></td></tr>
  </table>

  <h2>2. Resultados por dimensión clínica</h2>
  <table>
    <thead>
      <tr><th>Dimensión</th><th>Escala</th><th>Puntaje</th><th>Nivel de riesgo</th><th>Detalle</th></tr>
    </thead>
    <tbody>
      <tr><td>Estrés percibido</td><td>PSS-4</td><td>${r.puntajeEstres} / 16</td><td class="badge" style="color:${riesgoColorCss(r.riesgoEstres)}">${r.riesgoEstres}</td><td>P1:${r.pss1} · P2:${r.pss2} · P3:${r.pss3} · P4:${r.pss4}</td></tr>
      <tr><td>Ansiedad</td><td>GAD-2</td><td>${r.puntajeAnsiedad} / 6</td><td class="badge" style="color:${riesgoColorCss(r.riesgoAnsiedad)}">${r.riesgoAnsiedad}</td><td>G1:${r.gad1} · G2:${r.gad2}</td></tr>
      <tr><td>Ánimo y seguridad</td><td>PHQ-2 + Í9</td><td>${r.puntajeDepresion} / 6</td><td class="badge" style="color:${riesgoColorCss(r.riesgoAnimo)}">${r.riesgoAnimo}</td><td>PHQ-2: ${r.riesgoDepresion} · Ítem 9: ${escapeHtml(textoOpcion(OPCIONES_DIAS, r.phq9))}</td></tr>
      <tr><td>Batería profesional</td><td>MBI-2</td><td>${r.puntajeBurnout} / 12</td><td class="badge" style="color:${riesgoColorCss(r.riesgoBurnout)}">${r.riesgoBurnout}</td><td>Agotamiento ${r.mbiAe}/6 · Despers. ${r.mbiDp}/6</td></tr>
      <tr><td>Hábitos y consumo</td><td>AUDIT-C + SUST</td><td>${r.puntajeConsumo} / 12</td><td class="badge" style="color:${riesgoColorCss(r.riesgoConsumo)}">${r.riesgoConsumo}</td><td>Automedicación/sust.: ${escapeHtml(textoOpcion(OPCIONES_DIAS, r.sust1))}</td></tr>
    </tbody>
  </table>

  <h2>3. Detalle de respuestas (15 ítems)</h2>
  <table>
    <thead class="items-head">
      <tr><th>Ítem</th><th>Escala</th><th style="text-align:center">Valor</th><th>Respuesta seleccionada</th></tr>
    </thead>
    <tbody>
      ${filasItemsHtml}
    </tbody>
  </table>

  <p class="footer">Documento confidencial de tamizaje · No reemplaza una evaluación clínica · Dr. Jhasmany Ricardo Ojeda Cardona</p>
</body>
</html>`;

  imprimirHtmlEnIframe(html);
}

/**
 * Abre directamente el cuadro de diálogo de impresión con toda la tabla filtrada.
 */
export function imprimirTabla(registros: CheckinGuardiaRecord[]): void {
  const fechaHoy = formatearFecha(new Date());

  const filas = registros
    .map(
      (r) => `<tr>
        <td>${escapeHtml(formatearFecha(new Date(r.createdAt)))}</td>
        <td><strong>${escapeHtml(r.nombresApellidos)}</strong><br/><small>DNI ${escapeHtml(r.dni)} · ${r.edad}a · ${escapeHtml(r.anioResidencia)}</small></td>
        <td>${escapeHtml(r.especialidad)}<br/><small>${escapeHtml(r.universidad)}</small></td>
        <td style="color:${riesgoColorCss(r.riesgoEstres)};font-weight:700">${r.puntajeEstres}/16 (${r.riesgoEstres})</td>
        <td style="color:${riesgoColorCss(r.riesgoAnsiedad)};font-weight:700">${r.puntajeAnsiedad}/6 (${r.riesgoAnsiedad})</td>
        <td style="color:${riesgoColorCss(r.riesgoAnimo)};font-weight:700">${r.puntajeDepresion}/6 (${r.riesgoAnimo})${r.alertaRiesgoSuicida ? ' Í9+' : ''}</td>
        <td style="color:${riesgoColorCss(r.riesgoBurnout)};font-weight:700">${r.puntajeBurnout}/12 (${r.riesgoBurnout})</td>
        <td style="color:${riesgoColorCss(r.riesgoConsumo)};font-weight:700">${r.puntajeConsumo}/12 (${r.riesgoConsumo})</td>
        <td><strong>${escapeHtml(r.prioridadClinica)}</strong></td>
      </tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Listado Check-in de Guardia</title>
  <style>
    @page { size: landscape; margin: 10mm; }
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 16px; font-size: 11px; }
    h1 { margin: 0; font-size: 16px; color: #172554; }
    p { margin: 4px 0 12px; color: #475569; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; vertical-align: top; }
    th { background: #1e3a8a; color: #fff; font-size: 10px; }
    small { color: #64748b; }
    @media print { th { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <h1>Check-in de Guardia — Listado de Registros</h1>
  <p>Hospital Nacional PNP "Luis N. Sáenz" · Generado: ${escapeHtml(fechaHoy)} · Total: ${registros.length} registros</p>
  <table>
    <thead>
      <tr>
        <th>Fecha</th><th>Residente</th><th>Especialidad / Universidad</th>
        <th>Estrés</th><th>Ansiedad</th><th>Ánimo</th><th>Burnout</th><th>Consumo</th><th>Prioridad</th>
      </tr>
    </thead>
    <tbody>${filas}</tbody>
  </table>
</body>
</html>`;

  imprimirHtmlEnIframe(html);
}
