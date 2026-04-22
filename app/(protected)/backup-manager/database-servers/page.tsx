'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getDatabaseServers } from '@/lib/api/backup-manager';
import { ServersTable } from './_components/servers-table';
import { ServerFormDialog } from './_components/server-form-dialog';
import { TableFilters } from './_components/table-filters';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function DatabaseServersPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['database-servers', page, pageSize, filters, sortBy, sortOrder],
    queryFn: () => getDatabaseServers({ page, limit: pageSize, sortBy, sortOrder, ...filters }),
  });

  const handleSuccess = () => {
    setIsCreateOpen(false);
    queryClient.invalidateQueries({ queryKey: ['database-servers'] });
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const handleSortChange = (field: string, order: 'asc' | 'desc') => {
    setSortBy(field);
    setSortOrder(order);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Servidores de Base de Datos</h1>
          <p className="text-muted-foreground">
            Gestiona los servidores de bases de datos monitoreados
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Servidor
        </Button>
      </div>

      <TableFilters onFiltersChange={setFilters} />

      <ServersTable
        data={data?.data || []}
        isLoading={isLoading}
        pagination={data?.meta}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSortChange}
        onFiltersChange={setFilters}
      />

      <ServerFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
