import { ConcreteReportStatus, PublicConcreteSampling } from '../concrete-samplings.types';
import { REPORT_PRINT_CSS } from './report-print.styles';
import {
  CYLINDER_AREA_LABEL,
  CYLINDER_DIMENSIONS_LABEL,
  LAB_COORDINATOR_NAME,
  PRINT_NE,
  REPORT_DISCLAIMER,
  REPORT_LEGAL_NOTE,
  buildSpecimenNumber,
  computeCompressionAverages,
  escapeHtml,
  formatPrintComplianceSi,
  formatPrintDateLong,
  formatPrintDateShort,
  formatPrintLoad,
  formatPrintReportDate,
  formatPrintStrength,
  formatPrintTime,
  getCompressionRows,
  getReportComments,
  getSampledCylindersCount,
  getTechnicianName,
  h,
} from './report-print.utils';

function buildCompressionRowsHtml(sampling: PublicConcreteSampling): string {
  const rows = getCompressionRows(sampling);
  const technicianName = getTechnicianName(sampling);

  return rows
    .map((row) => {
      const isPending = row.status === ConcreteReportStatus.PENDIENTE;
      return `<tr class="print-compression-row">
        <td>${h(buildSpecimenNumber(sampling, row))}</td>
        <td>${h(isPending ? PRINT_NE : formatPrintDateShort(row.testedAt))}</td>
        <td>${h(row.ageDays)}</td>
        <td>${h(isPending ? PRINT_NE : formatPrintLoad(row.loadKg))}</td>
        <td>${h(isPending ? PRINT_NE : formatPrintStrength(row.strengthKgCm2))}</td>
        <td>${h(isPending ? PRINT_NE : formatPrintComplianceSi(row.complies))}</td>
        <td>${h(PRINT_NE)}</td>
        <td>${h(PRINT_NE)}</td>
        <td>${h(isPending ? PRINT_NE : technicianName)}</td>
      </tr>`;
    })
    .join('');
}

export function buildReportPrintHtml(
  sampling: PublicConcreteSampling,
  membreteDataUri: string,
): string {
  const technicianName = getTechnicianName(sampling);
  const compressionRows = getCompressionRows(sampling);
  const averages = computeCompressionAverages(compressionRows);
  const clientName = sampling.project.client.companyName;
  const reportDate = formatPrintReportDate(sampling.reportDate);
  const samplingDate = formatPrintDateLong(sampling.sampledAt);
  const comments = getReportComments(sampling);
  const mixDesignRow = sampling.mixDesign
    ? `<tr><td class="print-value" colspan="6">PEDIDO N°: ${h(sampling.mixDesign)}</td></tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Reporte ${escapeHtml(sampling.code)} — Lamatco</title>
  <style>${REPORT_PRINT_CSS}</style>
</head>
<body>
  <article class="print-letter-page">
    <div class="print-letter-bg" style="--print-membrete-url: url('${membreteDataUri}')" aria-hidden="true"></div>
    <div class="print-letter-content">
      <table class="print-grid">
        <tbody>
          <tr>
            <td class="print-label">Cliente:</td>
            <td class="print-value" colspan="3">${h(clientName)}</td>
            <td class="print-label">Fecha de Reporte:</td>
            <td class="print-value">${h(reportDate)}</td>
          </tr>
          <tr>
            <td class="print-label">Trabajo No.:</td>
            <td class="print-value" colspan="5">${h(sampling.mixDesign ?? sampling.project.name)}</td>
          </tr>
          <tr>
            <td class="print-label">Dirección:</td>
            <td class="print-value">${h(PRINT_NE)}</td>
            <td class="print-label">Evento No.:</td>
            <td class="print-value">${h(sampling.code)}</td>
            <td class="print-label">Lab No.</td>
            <td class="print-value">${h(sampling.code)}</td>
          </tr>
          <tr>
            <td class="print-label" colspan="6">Autorizado por: Cliente</td>
          </tr>
        </tbody>
      </table>

      <table class="print-grid print-section">
        <tbody>
          <tr>
            <td class="print-norm-side" rowspan="12">MUESTREO DE CONCRETO FRESCO DE ACUERDO A LA NORMA NMX-C-161-ONNCCE-2010</td>
            <td class="print-label print-label--section" colspan="2">FECHA MUESTREO</td>
            <td class="print-value" colspan="4">${h(samplingDate)}</td>
          </tr>
          <tr>
            <td class="print-label">Muestreado por:</td>
            <td class="print-value" colspan="2">${h(technicianName)}</td>
            <td class="print-label">Transportado por</td>
            <td class="print-value" colspan="2">${h(technicianName)}</td>
          </tr>
          <tr>
            <td class="print-label">Proyecto:</td>
            <td class="print-value" colspan="4">${h(sampling.project.name)}</td>
          </tr>
          <tr>
            <td class="print-label">Localización:</td>
            <td class="print-value" colspan="4">${h(sampling.element ?? sampling.testLocation)}</td>
          </tr>
          <tr>
            <td class="print-label">Ubic. prueba:</td>
            <td class="print-value" colspan="4">${h(sampling.testLocation)}</td>
          </tr>
          <tr>
            <td class="print-label">Arq/ingeniero:</td>
            <td class="print-value" colspan="4">${h(sampling.responsibleEngineer)}</td>
          </tr>
          <tr>
            <td class="print-label">Contratista:</td>
            <td class="print-value" colspan="4">${h(PRINT_NE)}</td>
          </tr>
          <tr>
            <td class="print-label">Proveedor:</td>
            <td class="print-value">${h(sampling.concreteSupplier)}</td>
            <td class="print-label" colspan="2">Tamaño máximo del agregado:</td>
            <td class="print-value" colspan="2">${h(PRINT_NE)}</td>
          </tr>
          <tr>
            <td class="print-label">Temp. ambiente:</td>
            <td class="print-value">${h(sampling.ambientTemperatureC)}</td>
            <td class="print-label">Camion No:</td>
            <td class="print-value">${h(sampling.truckNumber)}</td>
            <td class="print-label">Remision No:</td>
            <td class="print-value">${h(sampling.remissionNumber)}</td>
          </tr>
          <tr>
            <td class="print-label">Acumulado</td>
            <td class="print-value">${h(sampling.accumulatedVolume)}</td>
            <td class="print-label" colspan="2">Desviaciones:</td>
            <td class="print-value" colspan="2">${h(PRINT_NE)}</td>
          </tr>
          <tr>
            <td class="print-label">HORA DE SALIDA DE PLANTA:</td>
            <td class="print-value">${h(formatPrintTime(sampling.plantDepartureAt))}</td>
            <td class="print-label">Temperatura</td>
            <td class="print-value">${h(sampling.temperatureC)}</td>
            <td class="print-value" colspan="2">grados °C</td>
          </tr>
          <tr>
            <td class="print-label">HORA DE LLEGADA A OBRA:</td>
            <td class="print-value">${h(formatPrintTime(sampling.pourStartAt ?? sampling.sampledAt))}</td>
            <td class="print-label">Revenimiento</td>
            <td class="print-value" colspan="3">${h(sampling.slumpCm != null ? `${sampling.slumpCm} cm` : PRINT_NE)}</td>
          </tr>
          <tr>
            <td class="print-norm-side" rowspan="2">ENSAYES AL CONCRETO FRESCO DE ACUERDO A LAS NORMAS Y ESPECIFICACIONES NMX-C-162-ONNCCE-2010</td>
            <td class="print-label" colspan="5">Desviaciones:</td>
            <td class="print-value">${h(PRINT_NE)}</td>
          </tr>
          <tr>
            <td class="print-label">No. de Especimenes moldeados</td>
            <td class="print-value">${h(getSampledCylindersCount(sampling))}</td>
            <td class="print-label">Diametro/longitud</td>
            <td class="print-value">${h(CYLINDER_DIMENSIONS_LABEL)}</td>
            <td class="print-label">AREA NOMINAL</td>
            <td class="print-value">${h(CYLINDER_AREA_LABEL)}</td>
          </tr>
        </tbody>
      </table>

      <table class="print-grid print-title-block">
        <tbody>
          <tr>
            <td class="print-title-main" colspan="6">REPORTE MUESTREO / ENSAYE<br />ESPECIMENES DE CONCRETO</td>
          </tr>
          <tr>
            <td class="print-value print-value--strong" colspan="2">${h(clientName)}</td>
            <td class="print-value print-value--strong" colspan="2">${h(reportDate)}</td>
            <td class="print-value print-value--strong" colspan="2">${h(sampling.code)}</td>
          </tr>
          <tr>
            <td class="print-value" colspan="3">${h(sampling.concreteSupplier)}</td>
            <td class="print-label" colspan="3">Resistencia de diseño: ${h(sampling.designStrength)} kg/cm2</td>
          </tr>
          ${mixDesignRow}
          <tr>
            <td class="print-value" colspan="6">${h(sampling.project.name)}</td>
          </tr>
          <tr>
            <td class="print-value" colspan="6">${h(sampling.element ?? sampling.testLocation)}</td>
          </tr>
          <tr>
            <td class="print-value" colspan="6">${h(sampling.responsibleEngineer)}</td>
          </tr>
        </tbody>
      </table>

      <table class="print-grid print-compression-wrap">
        <tbody>
          <tr>
            <td class="print-norm-side print-norm-side--tall" rowspan="${compressionRows.length + 3}">ELABORACION Y CURADO EN OBRA DE ESPECIMENES DE CONCRETO DE ACUERDO A LA NORMA NMX-C-160-ONNCCE-2004</td>
            <td class="print-norm-top" colspan="9">ENSAYE DE RESISTENCIA A LA COMPRESIÓN EN LABORATORIO DE ACUERDO CON LA NORMA NMX-C-159-ONNCCE-2006 Y NMX-C-169-ONNCCE-1997</td>
          </tr>
          <tr>
            <td class="print-compression-title" colspan="9">RESISTENCIA A LA COMPRESIÓN</td>
          </tr>
          <tr class="print-compression-head">
            <th>Número del Especímen</th>
            <th>Fecha de Ensaye</th>
            <th>Edad en Días</th>
            <th colspan="2">Carga máxima resistida<br /><span class="print-unit-row"><span>kg</span><span>kg/cm²</span></span></th>
            <th>Conforme a lo indicado?</th>
            <th>Tipo de falla si fué<br />distinto a cono</th>
            <th>Defectos en<br />Especímenes/Cab.<br />Si los hay?</th>
            <th>Ensayados por</th>
          </tr>
          ${buildCompressionRowsHtml(sampling)}
          <tr class="print-compression-row print-compression-row--avg">
            <td class="print-label">PROMEDIO</td>
            <td></td>
            <td></td>
            <td>${h(averages.avgLoad)}</td>
            <td>${h(averages.avgStrength)}</td>
            <td colspan="4"></td>
          </tr>
        </tbody>
      </table>

      <table class="print-grid print-footer-grid">
        <tbody>
          <tr>
            <td class="print-label">Comentarios:</td>
            <td class="print-value" colspan="3">${h(comments)}</td>
          </tr>
          <tr>
            <td class="print-legal" colspan="4">${escapeHtml(REPORT_LEGAL_NOTE)}</td>
          </tr>
          <tr>
            <td class="print-legal print-legal--bold" colspan="4">${escapeHtml(REPORT_DISCLAIMER)}</td>
          </tr>
          <tr>
            <td class="print-sign-block" colspan="2">
              <p class="print-sign-role">COORDINADOR DE PROYECTOS</p>
              <p class="print-sign-name">${escapeHtml(LAB_COORDINATOR_NAME)}</p>
            </td>
            <td class="print-sign-block" colspan="2">
              <p class="print-sign-role">Distribución:</p>
              <p class="print-sign-role">Revisó:</p>
            </td>
          </tr>
          <tr>
            <td class="print-ne-legend" colspan="4">${escapeHtml(PRINT_NE)} = Parámetro no especificado</td>
          </tr>
        </tbody>
      </table>
    </div>
  </article>
</body>
</html>`;
}
