'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAlerts, getAlertStatistics, acknowledgeAlert, resolveAlert } from '@/lib/api/backup-manager';
import { AlertsList } from './_components/alerts-list';
import { AlertStats } from './_components/alert-stats';
import { AlertFilters } from './_components/alert-filters';
import { toast } from 'sonner';

export default function AlertsPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, string>>({ status: 'active' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['alerts', page, filters],
    queryFn: () => getAlerts({ page, limit: 20, ...filters }),
  });

  const { data: stats } = useQuery({
    queryKey: ['alert-statistics'],
    queryFn: getAlertStatistics,
  });

  const acknowledgeMutation = useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) => 
      acknowledgeAlert(id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['alert-statistics'] });
      toast.success('Alerta marcada como vista', {
        description: 'La alerta ha sido reconocida.',
      });
    },
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) => 
      resolveAlert(id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['alert-statistics'] });
      toast.success('Alerta resuelta', {
        description: 'La alerta ha sido marcada como resuelta.',
      });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Alertas</h1>
          <p className="text-muted-foreground">
            Gestiona las alertas del sistema
          </p>
        </div>
      </div>

      {stats && <AlertStats stats={stats} />}

      <AlertFilters filters={filters} onFiltersChange={setFilters} />

      <AlertsList
        alerts={data?.data || []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
        onAcknowledge={(id: string) => acknowledgeMutation.mutate({ id, userId: 'current-user' })}
        onResolve={(id: string) => resolveMutation.mutate({ id, userId: 'current-user' })}
      />
    </div>
  );
}
