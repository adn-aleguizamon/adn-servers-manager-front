'use client';

import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { StatusBadge } from '@/components/common/status-badge';
import { EmptyState } from '@/components/common/empty-state';
import { ExecutionTableSkeleton } from './execution-table-skeleton';
import { ErrorMessage } from '@/components/common/error-message';
import { ExecutionFilters } from './execution-filters';
import { useExecutionFilters } from '@/hooks/use-execution-filters';
import { useSnapshotExecutions } from '@/hooks/use-snapshot-executions';
import { formatDuration, formatSize } from '@/lib/format-utils';
import { Clock, Search, ClipboardList, ArrowUpDown, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { SnapshotExecution } from '@/types/snapshot-execution';

function ExecutionMobileCard({ execution, onClick }: { execution: SnapshotExecution; onClick: () => void }) {
  const serverName = execution.serverName || execution.config?.netcupServerName || `Server ${execution.netcupServerId}`;
  const duration = formatDuration(execution.startedAt, execution.completedAt);
  const size = formatSize(execution.snapshotSize);
  const date = format(new Date(execution.startedAt), "dd/MM/yyyy HH:mm", { locale: es });

  return (
    <Card
      className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
      onClick={onClick}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold truncate">
              {serverName} ({execution.netcupServerId})
            </h3>
            <p className="text-sm text-muted-foreground truncate">
              {execution.snapshotName || '-'}
            </p>
          </div>
          <div className="text-xs text-muted-foreground shrink-0">
            {date}
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm flex-wrap">
          <StatusBadge status={execution.status} size="sm" />
          {duration !== '-' && (
            <span className="text-muted-foreground">
              <Clock className="inline h-3 w-3 mr-1" />
              {duration}
            </span>
          )}
          {size !== '-' && (
            <span className="text-muted-foreground">{size}</span>
          )}
        </div>
      </div>
    </Card>
  );
}

export function ExecutionHistoryTable() {
  const router = useRouter();
  const { filters, updateFilter, resetFilters } = useExecutionFilters();
  const { data, isLoading, error, refetch, isFetching } = useSnapshotExecutions(filters);

  const handleRowClick = (id: string) => {
    router.push(`/snapshots/executions/${id}`);
  };

  const executions = data?.data || [];
  const pagination = data?.meta?.pagination;

  const handleSort = (column: string) => {
    if (filters.sortBy === column) {
      updateFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      updateFilter('sortBy', column);
      updateFilter('sortOrder', 'desc');
    }
  };

  const getSortIcon = (column: string) => {
    if (filters.sortBy !== column) return <ArrowUpDown className="h-4 w-4" />;
    return filters.sortOrder === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  if (isLoading) {
    return <ExecutionTableSkeleton />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={() => refetch()} />;
  }

  if (executions.length === 0) {
    const hasFilters = filters.status || filters.from || filters.to;
    return (
      <div className="space-y-4">
        <ExecutionFilters
          onFilterChange={updateFilter}
          onReset={resetFilters}
          filters={filters}
        />
        {hasFilters ? (
          <EmptyState
            icon={<Search className="h-12 w-12" />}
            title="No se encontraron resultados"
            description="Intenta ajustar los filtros de búsqueda."
            action={{
              label: 'Limpiar filtros',
              onClick: resetFilters,
            }}
          />
        ) : (
          <EmptyState
            icon={<ClipboardList className="h-12 w-12" />}
            title="No hay ejecuciones aún"
            description="Las ejecuciones aparecerán aquí cuando el scheduler ejecute los snapshots programados."
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ExecutionFilters
        onFilterChange={updateFilter}
        onReset={resetFilters}
        filters={filters}
      />

      <div className="hidden md:block">
        <Card className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => handleSort('netcupServerId')}
                  >
                    Servidor
                    {getSortIcon('netcupServerId')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => handleSort('snapshotName')}
                  >
                    Snapshot
                    {getSortIcon('snapshotName')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => handleSort('status')}
                  >
                    Estado
                    {getSortIcon('status')}
                  </Button>
                </TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Tamaño</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => handleSort('startedAt')}
                  >
                    Fecha
                    {getSortIcon('startedAt')}
                  </Button>
                </TableHead>
                <TableHead>Trigger</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {executions.map((execution, index) => {
                const serverName = execution.serverName || execution.config?.netcupServerName || `Server ${execution.netcupServerId}`;
                const duration = formatDuration(execution.startedAt, execution.completedAt);
                const size = formatSize(execution.snapshotSize);
                const date = format(new Date(execution.startedAt), "dd/MM/yyyy HH:mm", { locale: es });

                return (
                  <TableRow
                    key={execution.id}
                    className={`cursor-pointer ${index % 2 === 0 ? 'bg-muted/30' : ''}`}
                    onClick={() => handleRowClick(execution.id)}
                  >
                    <TableCell className="font-medium">
                      <div>
                        <div>{serverName}</div>
                        <div className="text-xs text-muted-foreground">
                          ({execution.netcupServerId})
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {execution.snapshotName || '-'}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={execution.status} size="sm" />
                    </TableCell>
                    <TableCell>{duration}</TableCell>
                    <TableCell>{size}</TableCell>
                    <TableCell>{date}</TableCell>
                    <TableCell>
                      <Badge variant={execution.triggeredBy === 'scheduler' ? 'secondary' : 'outline'}>
                        {execution.triggeredBy}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </div>

      <div className="md:hidden space-y-3">
        {executions.map((execution) => (
          <ExecutionMobileCard
            key={execution.id}
            execution={execution}
            onClick={() => handleRowClick(execution.id)}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Mostrar:</span>
          <Select
            value={filters.limit.toString()}
            onValueChange={(value) => updateFilter('limit', parseInt(value))}
          >
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-sm text-muted-foreground">registros</span>
        </div>
        {isFetching && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Cargando...
          </div>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {((pagination.page - 1) * pagination.limit) + 1}-
            {Math.min(pagination.page * pagination.limit, pagination.total)} de {pagination.total}
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => pagination.page > 1 && updateFilter('page', pagination.page - 1)}
                  className={pagination.page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum: number;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }
                
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      onClick={() => updateFilter('page', pageNum)}
                      isActive={pagination.page === pageNum}
                      className="cursor-pointer"
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}
              <PaginationItem>
                <PaginationNext
                  onClick={() => pagination.page < pagination.totalPages && updateFilter('page', pagination.page + 1)}
                  className={pagination.page === pagination.totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
