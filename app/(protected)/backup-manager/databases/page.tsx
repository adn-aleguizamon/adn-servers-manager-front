'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDatabases, getDatabaseStatistics } from '@/lib/api/backup-manager';
import { DatabasesTable } from './_components/databases-table';
import { DatabaseFilters } from './_components/database-filters';
import { DatabaseStats } from './_components/database-stats';
import { BulkUpdateDialog } from './_components/bulk-update-dialog';
import { Button } from '@/components/ui/button';

export default function DatabasesPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkUpdateOpen, setIsBulkUpdateOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['databases', page, pageSize, filters],
    queryFn: () => getDatabases({ page, limit: pageSize, ...filters }),
  });

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const { data: stats } = useQuery({
    queryKey: ['database-statistics', filters.serverId],
    queryFn: () => getDatabaseStatistics(filters.serverId),
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Bases de Datos</h1>
          <p className="text-muted-foreground">
            Gestiona y monitorea todas las bases de datos
          </p>
        </div>
        {selectedIds.length > 0 && (
          <Button onClick={() => setIsBulkUpdateOpen(true)}>
            Actualizar {selectedIds.length} seleccionadas
          </Button>
        )}
      </div>

      {stats && <DatabaseStats stats={stats} />}

      <DatabaseFilters filters={filters} onFiltersChange={setFilters} />

      <DatabasesTable
        data={data?.data || []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
      />

      <BulkUpdateDialog
        open={isBulkUpdateOpen}
        onOpenChange={setIsBulkUpdateOpen}
        selectedIds={selectedIds}
        onSuccess={() => {
          setIsBulkUpdateOpen(false);
          setSelectedIds([]);
        }}
      />
    </div>
  );
}
