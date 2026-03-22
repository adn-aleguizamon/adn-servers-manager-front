import { apiClient } from '@/lib/api-client';

export interface MariaDBContainer {
  id: string;
  clientName: string;
  slug: string;
  port: number;
  containerName: string;
  innodbBufferPoolSize: string;
  memoryLimit: string;
  status: string;
  createdAt: Date;
  serverId: string;
  templateId: string;
  server?: {
    id: string;
    name: string;
  };
  template?: {
    id: string;
    name: string;
  };
}

export interface ContainersResponse {
  data: MariaDBContainer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const containersService = {
  async getAll(params?: {
    serverId?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<ContainersResponse> {
    const queryParams = new URLSearchParams();
    if (params?.serverId) queryParams.append('serverId', params.serverId);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const response = await apiClient.get(`/container-creation/containers?${queryParams}`);
    return response.data;
  },

  async ping(id: string): Promise<{ success: boolean; message?: string; latency?: number }> {
    const response = await apiClient.post(`/container-creation/containers/${id}/ping`);
    return response.data;
  },

  async healthCheck(id: string): Promise<{ success: boolean; data?: any; message?: string }> {
    const response = await apiClient.post(`/container-creation/containers/${id}/health-check`);
    return response.data;
  },

  async updateConfig(id: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post(`/container-creation/containers/${id}/update-config`);
    return response.data;
  },

  async scanContainers(serverId: string): Promise<any[]> {
    const response = await apiClient.post(`/container-creation/scan/${serverId}`);
    return response.data;
  },

  async importContainers(serverId: string, containerIds: string[]): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post('/container-creation/import-containers', {
      serverId,
      containerIds,
    });
    return response.data;
  },
};
