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
  status: 'success' | 'pending' | 'slow_down';
  message?: string;
}

async function fetchProxy<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Error desconocido' }));
    throw { status: res.status, message: error.message || 'Error del servidor' };
  }

  return res.json();
}

export const netcupAuthService = {
  getStatus: () => fetchProxy<NetcupAuthStatus>('/api/netcup/auth/status'),
  
  startDeviceFlow: () => fetchProxy<DeviceFlowStartResponse>('/api/netcup/auth/device-flow/start', {
    method: 'POST',
  }),
  
  completeDeviceFlow: (deviceCode: string) => 
    fetchProxy<DeviceFlowCompleteResponse>('/api/netcup/auth/device-flow/complete', {
      method: 'POST',
      body: JSON.stringify({ deviceCode }),
    }),
  
  revoke: () => fetchProxy<{ success: boolean }>('/api/netcup/auth/revoke', {
    method: 'POST',
  }),
};
