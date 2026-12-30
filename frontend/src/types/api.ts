export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ComponentStatus {
  status: 'UP' | 'DOWN' | string;
  details: string;
}

export interface HealthStatus {
  status: 'UP' | 'DEGRADED' | 'DOWN' | string;
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  components: Record<string, ComponentStatus>;
}
