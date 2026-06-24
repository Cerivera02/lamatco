import fs from 'node:fs';
import path from 'node:path';
import { ADMINISTRATIVE_DIR } from '../../../config/paths';
import { concreteSamplingsService } from '../concrete-samplings.service';
import { buildReportPrintHtml } from './report-print.template';

let cachedMembreteDataUri: string | null = null;

function getMembreteDataUri(): string {
  if (cachedMembreteDataUri) {
    return cachedMembreteDataUri;
  }

  const membretePath = path.join(ADMINISTRATIVE_DIR, 'membrete.png');
  const buffer = fs.readFileSync(membretePath);
  cachedMembreteDataUri = `data:image/png;base64,${buffer.toString('base64')}`;
  return cachedMembreteDataUri;
}

export const reportPrintService = {
  async buildHtml(samplingId: string): Promise<string> {
    const sampling = await concreteSamplingsService.getById(samplingId);
    return buildReportPrintHtml(sampling, getMembreteDataUri());
  },
};
