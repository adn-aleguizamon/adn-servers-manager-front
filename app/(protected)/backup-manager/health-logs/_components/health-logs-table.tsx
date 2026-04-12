'use client';

import { useState } from 'react';
import { HealthLog } from '@/lib/api/backup-manager';
import { HealthStatusBadge } from '@/components/backup-manager/health-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Eye, Loader2 } from 'lucide-react';
import { HealthLogDetailsDialog } from './health-log-details-dialog';

interface HealthLogsTableProps {
  data: HealthLog[];
  isLoading: boolean;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
}

export function HealthLogsTable({
  data,
  isLoading,
  pagination,
  onPageChange,
}: HealthLogsTableProps) {
  const [selectedLog, setSelectedLog] = useState<HealthLog | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Base de Datos</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Problemas</TableHead>
              <TableHead>Tablas</TableHead>
              <TableHead>Corruptas</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Origen</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  No hay logs de salud registrados
                </TableCell>
              </TableRow>
            ) : (
              data.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{log.database?.databaseName || 'N/A'}</div>
                      <div className="text-xs text-muted-foreground">
                        {log.server?.name || 'N/A'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <HealthStatusBadge status={log.status} />
                  </TableCell>
                  <TableCell className="text-sm">
                    {log.issuesFound > 0 ? (
                      <span className="text-destructive font-medium">
                        {log.issuesFound} encontrados
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Ninguno</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {log.tablesChecked || 0} revisadas
                  </TableCell>
                  <TableCell className="text-sm">
                    {log.corruptedTables > 0 ? (
                      <span className="text-destructive font-medium">
                        {log.corruptedTables}
                      </span>
                    ) : (
                      <span className="text-green-600">0</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDate(log.checkedAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{log.source}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedLog(log);
                        setIsDetailsOpen(true);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {data.length} de {pagination.total} logs
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}

      <HealthLogDetailsDialog
        log={selectedLog}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </div>
  );
}
