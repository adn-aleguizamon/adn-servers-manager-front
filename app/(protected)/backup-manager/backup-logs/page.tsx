'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBackupLogs, getBackupStatistics } from '@/lib/api/backup-manager';
import { BackupLogsTable } from './_components/backup-logs-table';
import { BackupStats } from './_components/backup-stats';
import { BackupFilters } from './_components/backup-filters';
import { BackupChart } from './_components/backup-chart';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { convertToCSV, downloadCSV } from '@/lib/utils/csv-export';
import { toast } from 'sonner';

export default function BackupLogsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['backup-logs', page, limit, filters],
    queryFn: () => getBackupLogs({ page, limit, ...filters }),
  });

  const { data: stats } = useQuery({
    queryKey: ['backup-statistics', filters],
    queryFn: () => getBackupStatistics(filters),
  });

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleExportCSV = async () => {
    try {
      const allLogs = await getBackupLogs({ ...filters, limit: 10000 });
      const csv = convertToCSV(allLogs.data);
      downloadCSV(csv, 'backup-logs.csv');
      toast.success('CSV exportado', {
        description: 'El archivo se ha descargado correctamente.',
      });
    } catch (error) {
      toast.error('Error al exportar', {
        description: 'No se pudo exportar el archivo CSV.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Logs de Backup</h1>
          <p className="text-muted-foreground">
            Historial completo de backups realizados
          </p>
        </div>
        <Button onClick={handleExportCSV} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Exportar CSV
        </Button>
      </div>

      {stats && <BackupStats stats={stats} />}

      {stats?.dailyBackups && <BackupChart data={stats.dailyBackups} />}

      <BackupFilters filters={filters} onFiltersChange={setFilters} />

      <BackupLogsTable
        data={data?.data || []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
        onLimitChange={handleLimitChange}
      />
    </div>
  );
}
