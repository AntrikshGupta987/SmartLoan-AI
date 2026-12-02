import axios from 'axios';
import {
  ApplicantInput,
  ApplicationDetail,
  ApplicationListItem,
  AssessmentResponse,
  AnalyticsSummary,
  ModelMetrics,
} from '../types';

const API_BASE = '/api';

export const api = {
  // Submit new application with full AI assessment
  submitApplication: async (data: ApplicantInput): Promise<ApplicationDetail> => {
    const response = await axios.post<ApplicationDetail>(`${API_BASE}/applications`, data);
    return response.data;
  },

  // List applications with search & filter
  listApplications: async (params?: {
    search?: string;
    classification?: string;
    employment_type?: string;
  }): Promise<ApplicationListItem[]> => {
    const response = await axios.get<ApplicationListItem[]>(`${API_BASE}/applications`, { params });
    return response.data;
  },

  // Get specific application by ID
  getApplication: async (id: string): Promise<ApplicationDetail> => {
    const response = await axios.get<ApplicationDetail>(`${API_BASE}/applications/${id}`);
    return response.data;
  },

  // Delete application
  deleteApplication: async (id: string): Promise<{ status: string; message: string }> => {
    const response = await axios.delete<{ status: string; message: string }>(`${API_BASE}/applications/${id}`);
    return response.data;
  },

  // On-the-fly prediction without persistence
  predict: async (data: Partial<ApplicantInput>): Promise<AssessmentResponse> => {
    const response = await axios.post<AssessmentResponse>(`${API_BASE}/predict`, data);
    return response.data;
  },

  // Dashboard analytics
  getAnalytics: async (params?: { classification?: string; employment_type?: string }): Promise<AnalyticsSummary> => {
    const response = await axios.get<AnalyticsSummary>(`${API_BASE}/dashboard/analytics`, { params });
    return response.data;
  },

  // Bayesian model metrics
  getModelMetrics: async (): Promise<ModelMetrics> => {
    const response = await axios.get<ModelMetrics>(`${API_BASE}/model/metrics`);
    return response.data;
  },

  // Retrain model
  retrainModel: async (): Promise<ModelMetrics> => {
    const response = await axios.post<ModelMetrics>(`${API_BASE}/model/train`);
    return response.data;
  },
};
