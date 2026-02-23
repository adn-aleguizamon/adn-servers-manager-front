import { api } from './api';

export interface NetcupAuthStatus {
  authenticated: boolean;
  expiresAt?: string;
}

export interface DeviceFlowStartResponse {
  userCode: string;
  verificationUri: string;
  expiresIn: number;
  deviceCode: string;
  interval?: number;
}

export interface DeviceFlowCompleteResponse {
  success: boolean;
  authenticated?: boolean;
}

export const netcupAuthService = {
  getStatus: () => api.get<NetcupAuthStatus>('/api/netcup/auth/status'),
  
  startDeviceFlow: () => api.post<DeviceFlowStartResponse>('/api/netcup/auth/device-flow/start'),
  
  completeDeviceFlow: (deviceCode: string) => 
    api.post<DeviceFlowCompleteResponse>('/api/netcup/auth/device-flow/complete', { deviceCode }),
  
  revoke: () => api.post<{ success: boolean }>('/api/netcup/auth/revoke'),
};
