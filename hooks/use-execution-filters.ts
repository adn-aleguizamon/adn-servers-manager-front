import { useState } from 'react';

export interface ExecutionFilters {
  configId?: string;
  netcupServerId?: number;
  status?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export function useExecutionFilters() {
  const [filters, setFilters] = useState<ExecutionFilters>({
    page: 1,
    limit: 20,
    sortBy: 'startedAt',
    sortOrder: 'desc',
  });

  const updateFilter = (key: keyof ExecutionFilters, value: string | number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      // Reset to page 1 when changing filters (except page and limit)
      page: key === 'page' || key === 'limit' ? prev.page : 1,
    }));
  };

  const resetFilters = () => {
    setFilters({
      page: 1,
      limit: 20,
      sortBy: 'startedAt',
      sortOrder: 'desc',
    });
  };

  return {
    filters,
    updateFilter,
    resetFilters,
  };
}
