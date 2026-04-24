'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getHealthLogs, getHealthStatistics, getDatabasesWithIssues } from '@/lib/api/backup-manager';
import { HealthLogsTable } from './_components/health-logs-table';
import { HealthStats } from './_components/health-stats';
import { HealthFilters } from './_components/health-filters';
import { DatabasesWithIssues } from './_components/databases-with-issues';
import { HealthChart } from './_components/health-chart';

export default function HealthLogsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [orderBy, setOrderBy] = useState('checkedAt');
  const [orderDirection, setOrderDirection] = useState<'asc' | 'desc'>('desc');

  const { data, isLoading } = useQuery({
    queryKey: ['health-logs', page, limit, filters, orderBy, orderDirection],
    queryFn: () => getHealthLogs({ page, limit, orderBy, orderDirection, ...filters }),
  });

  const { data: stats } = useQuery({
    queryKey: ['health-statistics', filters],
    queryFn: () => getHealthStatistics(filters),
  });

  const { data: dbsWithIssues } = useQuery({
    queryKey: ['databases-with-issues'],
    queryFn: getDatabasesWithIssues,
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Logs de Salud</h1>
          <p className="text-muted-foreground">
            Historial de health checks y problemas detectados
          </p>
        </div>
      </div>

      {stats && <HealthStats stats={stats} />}

      {dbsWithIssues && dbsWithIssues.length > 0 && (
        <DatabasesWithIssues databases={dbsWithIssues} />
      )}

      {stats?.dailyChecks && <HealthChart data={stats.dailyChecks} />}

      <HealthFilters filters={filters} onFiltersChange={setFilters} />

      <HealthLogsTable
        data={data?.data || []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
        onLimitChange={setLimit}
        orderBy={orderBy}
        orderDirection={orderDirection}
        onSort={(column, direction) => {
          setOrderBy(column);
          setOrderDirection(direction);
        }}
      />
    </div>
  );
}
