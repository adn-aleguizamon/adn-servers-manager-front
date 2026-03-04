import { api } from './api';
import type {
  SnapshotExecution,
  SnapshotExecutionDetail,
  ExecutionQueryParams,
} from '@/types/snapshot-execution';

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export const snapshotExecutionService = {
  list: (params?: ExecutionQueryParams) => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.sortBy) queryParams.set('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.set('sortOrder', params.sortOrder);
    if (params?.configId) queryParams.set('configId', params.configId);
    if (params?.netcupServerId)
      queryParams.set('netcupServerId', params.netcupServerId.toString());
    if (params?.status) queryParams.set('status', params.status);
    if (params?.from) queryParams.set('from', params.from);
    if (params?.to) queryParams.set('to', params.to);

    const query = queryParams.toString();
    return api.get<PaginatedResponse<SnapshotExecution>>(
      `/api/snapshot-executions${query ? `?${query}` : ''}`
    );
  },

  getById: (id: string) =>
    api.get<SnapshotExecutionDetail>(`/api/snapshot-executions/${id}`),

  getActive: () =>
    api.get<{ data: SnapshotExecution[] }>('/api/snapshot-executions/active'),
};
