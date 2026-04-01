import { apiClient } from '@/lib/api-client';

export interface ScannedContainer {
  id: string;
  name: string;
  slug: string;
  port: number;
  status: string;
  image: string;
  state: string;
  exists: boolean;
  existingId?: string;
}

export interface MariaDBContainer {
  id: string;
  serverId: string;
  clientName: string;
  slug: string;
  port: number;
  containerName: string;
  status: string;
  mariadbStatus: string;
  createdAt: string;
  updatedAt: string;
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
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<ContainersResponse> {
    const queryParams = new URLSearchParams();
    if (params?.serverId) queryParams.append('serverId', params.serverId);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const response = await apiClient.get(`/container-creation/containers?${queryParams}`);
    return response.data;
  },

  async ping(id: string): Promise<{ success: boolean; message?: string; latency?: number; status?: string; error?: string; agentVersion?: string; agentStatus?: string }> {
    const response = await apiClient.post(`/container-creation/containers/${id}/ping`);
    return response.data;
  },

  async healthCheck(id: string): Promise<{ success: boolean; data?: Record<string, unknown>; message?: string }> {
    const response = await apiClient.post(`/container-creation/containers/${id}/health-check`);
    return response.data;
  },

  async updateConfig(id: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post(`/container-creation/containers/${id}/update-config`);
    return response.data;
  },

  async scanContainers(serverId: string): Promise<ScannedContainer[]> {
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

  async delete(id: string): Promise<{ success: boolean; message?: string }> {
    const response = await apiClient.delete(`/container-creation/containers/${id}`);
    return response.data;
  },

  async updateContainer(id: string, data: { memoryLimit: string; mycnfContent: string }): Promise<any> {
    const response = await apiClient.patch(`/container-creation/containers/${id}/update`, data);
    return response.data;
  },
};
