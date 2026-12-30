import { apiClient } from './api';
import { ApiResponse, HealthStatus } from '../types/api';

export async function fetchDetailedHealth(): Promise<HealthStatus> {
  const response = await apiClient.get<ApiResponse<HealthStatus>>('/health/details');
  return response.data.data;
}
