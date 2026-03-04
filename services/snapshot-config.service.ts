import { api } from './api';

export interface SnapshotConfig {
  id: string;
  netcupServerId: number;
  netcupServerName: string;
  schedule: string;
  timezone: string;
  diskName: string;
  onlineSnapshot: boolean;
  shutdownBefore: boolean;
  startupAfter: boolean;
  retentionDays: number;
  maxSnapshots: number;
  enabled: boolean;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lastExecution?: {
    id: string;
    status: string;
    startedAt: string;
    completedAt?: string;
  };
  nextExecutionAt?: string;
}

export interface CreateSnapshotConfigDto {
  netcupServerId: number;
  schedule: string;
  timezone: string;
  diskName?: string;
  onlineSnapshot: boolean;
  shutdownBefore: boolean;
  startupAfter: boolean;
  retentionDays: number;
  maxSnapshots: number;
  description?: string;
}

export interface UpdateSnapshotConfigDto {
  schedule?: string;
  timezone?: string;
  diskName?: string;
  onlineSnapshot?: boolean;
  shutdownBefore?: boolean;
  startupAfter?: boolean;
  retentionDays?: number;
  maxSnapshots?: number;
  enabled?: boolean;
  description?: string;
}

export interface SnapshotConfigsResponse {
  data: SnapshotConfig[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export const snapshotConfigService = {
  list: () =>
    api.get<SnapshotConfigsResponse>('/api/snapshot-configs'),
  getById: (id: string) => 
    api.get<SnapshotConfig>(`/api/snapshot-configs/${id}`),
  create: (data: CreateSnapshotConfigDto) =>
    api.post<SnapshotConfig>('/api/snapshot-configs', data),
  update: (id: string, data: UpdateSnapshotConfigDto) =>
    api.patch<SnapshotConfig>(`/api/snapshot-configs/${id}`, data),
  remove: (id: string) =>
    api.delete<{ message: string; id: string }>(`/api/snapshot-configs/${id}`),
  toggle: (id: string) =>
    api.patch<{ id: string; enabled: boolean; message: string }>(
      `/api/snapshot-configs/${id}/toggle`
    ),
};
