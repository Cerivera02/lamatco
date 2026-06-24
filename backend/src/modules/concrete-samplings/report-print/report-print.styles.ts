/** Estilos embebidos del reporte (hoja carta). */
export const REPORT_PRINT_CSS = `
body {
  margin: 0;
  background: #e2e8f0;
}

.print-letter-page {
  position: relative;
  width: 8.5in;
  height: 11in;
  min-height: 11in;
  overflow: hidden;
  background-color: #fff;
  margin: 0 auto;
  color: #111;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 7.5pt;
  line-height: 1.2;
}

.print-letter-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-color: #fff;
  background-image: var(--print-membrete-url);
  background-repeat: no-repeat;
  background-position: top center;
  background-size: auto 11in;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.print-letter-content {
  position: relative;
  z-index: 1;
  height: 100%;
  box-sizing: border-box;
  padding: 1.42in 0.48in 0.58in 0.68in;
}

.print-grid {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  margin-bottom: 0;
  background: #fff;
}

.print-grid td,
.print-grid th {
  border: 1px solid #222;
  padding: 1px 3px;
  vertical-align: middle;
  word-break: break-word;
  background-color: #fff;
}

.print-section,
.print-title-block,
.print-compression-wrap,
.print-footer-grid {
  margin-top: -1px;
}

.print-label { font-weight: 600; white-space: nowrap; }
.print-label--section { font-size: 7pt; text-transform: uppercase; }
.print-value { font-weight: 400; }
.print-value--strong { font-weight: 700; text-align: center; }

.print-norm-side {
  width: 0.34in;
  max-width: 0.34in;
  min-width: 0.34in;
  padding: 2px 1px;
  font-size: 5pt;
  font-weight: 700;
  text-align: center;
  vertical-align: middle;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  line-height: 1.05;
  letter-spacing: 0.01em;
  background-color: #fff;
}

.print-norm-side--tall { font-size: 4.75pt; }
.print-norm-top { font-size: 6pt; font-weight: 700; text-align: center; padding: 2px 4px; }
.print-title-main { text-align: center; font-size: 9pt; font-weight: 700; letter-spacing: 0.03em; padding: 4px 2px; }
.print-compression-title { text-align: center; font-size: 8pt; font-weight: 700; padding: 2px; }
.print-compression-head th { font-size: 6pt; font-weight: 700; text-align: center; padding: 2px 1px; line-height: 1.1; }
.print-compression-row td { font-size: 7pt; text-align: center; padding: 2px 1px; }
.print-compression-row--avg td { font-weight: 700; }
.print-unit-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0; font-size: 6pt; font-weight: 600; }
.print-legal { font-size: 6pt; line-height: 1.15; padding: 3px 4px; text-align: justify; }
.print-legal--bold { font-weight: 700; }
.print-sign-block { height: 0.55in; vertical-align: bottom; padding: 4px 6px; }
.print-sign-role { margin: 0; font-size: 6.5pt; font-weight: 700; }
.print-sign-name { margin: 0.15in 0 0; font-size: 7pt; font-weight: 700; text-align: center; }
.print-ne-legend { font-size: 6pt; font-style: italic; padding: 2px 4px; }

@media print {
  @page { size: letter portrait; margin: 0; }
  body { background: #fff; }
  .print-letter-page {
    margin: 0;
    box-shadow: none;
  }
  .print-letter-bg {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;
