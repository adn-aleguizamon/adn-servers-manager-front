'use client';

import { useState } from 'react';
import { BackupLog } from '@/lib/api/backup-manager';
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
import { formatBytes, formatDuration } from '@/lib/utils';
import { BackupLogDetailsDialog } from './backup-log-details-dialog';

interface BackupLogsTableProps {
  data: BackupLog[];
  isLoading: boolean;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
}

export function BackupLogsTable({
  data,
  isLoading,
  pagination,
  onPageChange,
}: BackupLogsTableProps) {
  const [selectedLog, setSelectedLog] = useState<BackupLog | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const getStatusBadge = (status: string) => {
    const config = {
      success: { variant: 'default' as const, label: 'Exitoso' },
      failed: { variant: 'destructive' as const, label: 'Fallido' },
      in_progress: { variant: 'outline' as const, label: 'En progreso' },
    };
    const { variant, label } = config[status as keyof typeof config] || config.success;
    return <Badge variant={variant}>{label}</Badge>;
  };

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
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Tamaño</TableHead>
              <TableHead>Duración</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Origen</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  No hay logs de backup registrados
                </TableCell>
              </TableRow>
            ) : (
              data.map((log) => {
                const duration = log.completedAt && log.startedAt
                  ? new Date(log.completedAt).getTime() - new Date(log.startedAt).getTime()
                  : null;

                return (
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
                      <Badge variant="outline">
                        {log.backupType === 'full' ? 'Completo' : 'Incremental'}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(log.status)}</TableCell>
                    <TableCell className="text-sm">
                      {log.sizeBytes ? formatBytes(log.sizeBytes) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {duration ? formatDuration(duration) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(log.startedAt)}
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
                );
              })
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

      <BackupLogDetailsDialog
        log={selectedLog}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </div>
  );
}
