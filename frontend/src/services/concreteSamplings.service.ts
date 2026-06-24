import { apiRequest, apiUpload, fetchAuthenticatedBlob } from './http';
import type {
  ActiveProjectOption,
  CompleteCompressionReportPayload,
  ConcreteSampling,
  CreateConcreteSamplingPayload,
  PendingReport,
  SlumpPhoto,
} from '@/shared/types/concreteSampling';
import type { PaginatedResponse, PaginationParams } from '@/shared/types/pagination';
import { buildPaginationQuery } from '@/shared/types/pagination';

export const concreteSamplingsService = {
  getAll(
    params: PaginationParams & { projectId?: string } = {},
  ): Promise<PaginatedResponse<ConcreteSampling>> {
    const query = buildPaginationQuery(params);
    if (params.projectId) {
      return apiRequest<PaginatedResponse<ConcreteSampling>>(
        `/concrete-samplings?${query}&projectId=${params.projectId}`,
      );
    }
    return apiRequest<PaginatedResponse<ConcreteSampling>>(`/concrete-samplings?${query}`);
  },

  getActiveProjects(): Promise<ActiveProjectOption[]> {
    return apiRequest<ActiveProjectOption[]>('/concrete-samplings/active-projects');
  },

  getNextCode(projectId: string, specimenId: string): Promise<{ code: string }> {
    const params = new URLSearchParams({
      projectId,
      specimenId,
    });
    return apiRequest<{ code: string }>(`/concrete-samplings/next-code?${params.toString()}`);
  },

  getPendingReports(date?: string): Promise<PendingReport[]> {
    const query = date ? `?date=${date}` : '';
    return apiRequest<PendingReport[]>(`/concrete-samplings/pending${query}`);
  },

  getById(id: string): Promise<ConcreteSampling> {
    return apiRequest<ConcreteSampling>(`/concrete-samplings/${id}`);
  },

  async fetchReportHtml(id: string): Promise<string> {
    const blob = await fetchAuthenticatedBlob(`/concrete-samplings/${id}/report`);
    return blob.text();
  },

  create(payload: CreateConcreteSamplingPayload): Promise<ConcreteSampling> {
    return apiRequest<ConcreteSampling>('/concrete-samplings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  uploadSlumpPhotos(samplingId: string, photos: File[]): Promise<SlumpPhoto[]> {
    const formData = new FormData();
    photos.forEach((photo) => {
      formData.append('photos', photo);
    });
    return apiUpload<SlumpPhoto[]>(`/concrete-samplings/${samplingId}/slump-photos`, formData);
  },

  getSlumpPhotoUrl(samplingId: string, photoId: string) {
    return `/concrete-samplings/${samplingId}/attachments/${photoId}/file`;
  },

  completeReport(
    samplingId: string,
    reportId: string,
    payload: CompleteCompressionReportPayload,
  ): Promise<ConcreteSampling> {
    return apiRequest<ConcreteSampling>(
      `/concrete-samplings/${samplingId}/reports/${reportId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};
