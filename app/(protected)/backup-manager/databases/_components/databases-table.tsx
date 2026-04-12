'use client';

import { useState } from 'react';
import { Database } from '@/lib/api/backup-manager';
import { Checkbox } from '@/components/ui/checkbox';
import { DatabaseStatusBadge } from '@/components/backup-manager/database-status-badge';
import { HealthStatusBadge } from '@/components/backup-manager/health-status-badge';
import { PriorityBadge } from '@/components/backup-manager/priority-badge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, MoreHorizontal, Pencil, Loader2 } from 'lucide-react';
import { DatabaseDetailsDialog } from './database-details-dialog';

interface DatabasesTableProps {
  data: Database[];
  isLoading: boolean;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export function DatabasesTable({
  data,
  isLoading,
  pagination,
  onPageChange,
  selectedIds,
  onSelectionChange,
}: DatabasesTableProps) {
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedDatabase, setSelectedDatabase] = useState<Database | null>(null);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange(data.map((db) => db.id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedIds, id]);
    } else {
      onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id));
    }
  };

  const handleViewDetails = (database: Database) => {
    setSelectedDatabase(database);
    setDetailsDialogOpen(true);
  };

  const formatBytes = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'Nunca';
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const allSelected = data.length > 0 && selectedIds.length === data.length;

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Servidor</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Salud</TableHead>
              <TableHead>Prioridad</TableHead>
              <TableHead>Tamaño</TableHead>
              <TableHead>Tablas</TableHead>
              <TableHead>Último Backup</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="text-center text-muted-foreground">
                  No hay bases de datos registradas
                </TableCell>
              </TableRow>
            ) : (
              data.map((database) => (
                <TableRow key={database.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(database.id)}
                      onCheckedChange={(checked) =>
                        handleSelectRow(database.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  <TableCell className="font-medium">{database.databaseName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {database.server?.name || 'N/A'}
                  </TableCell>
                  <TableCell>
                    <DatabaseStatusBadge status={database.status} />
                  </TableCell>
                  <TableCell>
                    <HealthStatusBadge status={database.healthStatus} />
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={database.priority} />
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatBytes(database.sizeBytes)}
                  </TableCell>
                  <TableCell className="text-sm">{database.tableCount || 0}</TableCell>
                  <TableCell className="text-sm">
                    {formatDate(database.lastBackupAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {database.tags?.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {database.tags?.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{database.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleViewDetails(database)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Ver Detalles
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
            Mostrando {data.length} de {pagination.total} bases de datos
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

      <DatabaseDetailsDialog
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        database={selectedDatabase}
      />
    </div>
  );
}
