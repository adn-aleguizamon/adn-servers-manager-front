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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Eye, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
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
  onLimitChange?: (limit: number) => void;
}

export function BackupLogsTable({
  data,
  isLoading,
  pagination,
  onPageChange,
  onLimitChange,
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
            <TableRow className="bg-muted/50">
              <TableHead>Base de Datos</TableHead>
              <TableHead>Servidor BD</TableHead>
              <TableHead>Servidor Físico</TableHead>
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
                <TableCell colSpan={10} className="text-center text-muted-foreground">
                  No hay logs de backup registrados
                </TableCell>
              </TableRow>
            ) : (
              data.map((log, index) => {
                const duration = log.duration ? log.duration * 1000 : null;

                return (
                  <TableRow key={log.id} className={index % 2 === 0 ? 'bg-white' : 'bg-muted/30'}>
                    <TableCell className="font-medium">
                      {log.database?.databaseName || 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.database?.server?.name || 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.database?.server?.server?.name || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {log.backupType === 'full' ? 'Completo' : log.backupType === 'incremental' ? 'Incremental' : 'Diferencial'}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(log.status)}</TableCell>
                    <TableCell className="text-sm">
                      {log.backupSize ? formatBytes(log.backupSize) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {duration ? formatDuration(duration) : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(log.startedAt)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {log.source === 'container' ? 'Contenedor' : 'Central'}
                      </Badge>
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

      {pagination && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Filas por página:</span>
            <Select value={pagination.limit.toString()} onValueChange={(value) => onLimitChange?.(parseInt(value))}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
                <SelectItem value="500">500</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <p className="text-sm text-muted-foreground">
            Mostrando {data.length} de {pagination.total} logs
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(1)}
              disabled={pagination.page === 1}
            >
              Primera
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-1">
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
                  <Button
                    key={pageNum}
                    variant={pagination.page === pageNum ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onPageChange(pageNum)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.totalPages)}
              disabled={pagination.page >= pagination.totalPages}
            >
              Última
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
