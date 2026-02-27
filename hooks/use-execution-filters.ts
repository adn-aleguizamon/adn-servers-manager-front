import { useState } from 'react';

export interface ExecutionFilters {
  configId?: string;
  netcupServerId?: number;
  status?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export function useExecutionFilters() {
  const [filters, setFilters] = useState<ExecutionFilters>({
    page: 1,
    limit: 20,
  });

  const updateFilter = (key: keyof ExecutionFilters, value: string | number | undefined) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? (value as number) : 1,
    }));
  };

  const resetFilters = () => {
    setFilters({
      page: 1,
      limit: 20,
    });
  };

  return {
    filters,
    updateFilter,
    resetFilters,
  };
}
