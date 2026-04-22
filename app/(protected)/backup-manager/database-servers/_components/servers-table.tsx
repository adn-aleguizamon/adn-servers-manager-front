'use client';

import { useState } from 'react';
import { DatabaseServer } from '@/lib/api/backup-manager';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MoreHorizontal, TestTube, Pencil, Trash, Loader2, Info, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { ServerFormDialog } from './server-form-dialog';
import { TestConnectionDialog } from './test-connection-dialog';
import { DeleteConfirmDialog } from './delete-confirm-dialog';
import { ServerDetailsDialog } from './server-details-dialog';

interface ServersTableProps {
  data: DatabaseServer[];
  isLoading: boolean;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  onFiltersChange: (filters: Record<string, unknown>) => void;
}

export function ServersTable({
  data,
  isLoading,
  pagination,
  onPageChange,
  onPageSizeChange,
  onSortChange,
}: ServersTableProps) {
  const [editServer, setEditServer] = useState<DatabaseServer | null>(null);
  const [detailsServer, setDetailsServer] = useState<DatabaseServer | null>(null);
  const [testServerId, setTestServerId] = useState<string | null>(null);
  const [deleteServerId, setDeleteServerId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: string) => {
    const newOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortBy(field);
    setSortOrder(newOrder);
    onSortChange(field, newOrder);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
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
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => handleSort('name')} className="-ml-3">
                  Nombre
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Servidor Físico</TableHead>
              <TableHead>Engine</TableHead>
              <TableHead>Host</TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => handleSort('port')} className="-ml-3">
                  Puerto
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => handleSort('status')} className="-ml-3">
                  Estado
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Monitoreo</TableHead>
              <TableHead>Backup</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground">
                  No hay servidores registrados
                </TableCell>
              </TableRow>
            ) : (
              data.map((server, index) => (
                <TableRow key={server.id} className={index % 2 === 1 ? 'bg-muted/50' : ''}>
                  <TableCell className="font-medium">{server.name}</TableCell>
                  <TableCell>
                    {server.server?.name ? (
                      <span className="text-sm">{server.server.name}</span>
                    ) : (
                      <span className="text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{server.engine}</Badge>
                  </TableCell>
                  <TableCell>{server.host}</TableCell>
                  <TableCell>{server.port}</TableCell>
                  <TableCell>
                    <Badge
                      variant={server.status === 'active' ? 'default' : 'secondary'}
                    >
                      {server.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={server.monitoringEnabled ? 'default' : 'outline'}>
                      {server.monitoringEnabled ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={server.backupEnabled ? 'default' : 'outline'}>
                      {server.backupEnabled ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setDetailsServer(server)}>
                          <Info className="mr-2 h-4 w-4" />
                          Ver Detalles
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setTestServerId(server.id)}>
                          <TestTube className="mr-2 h-4 w-4" />
                          Test Conexión
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setEditServer(server)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteServerId(server.id)}
                          className="text-destructive"
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          Eliminar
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

      {pagination && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Mostrando {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} de {pagination.total} servidores
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Filas por página:</span>
              <Select
                value={pagination.limit.toString()}
                onValueChange={(value) => onPageSizeChange(Number(value))}
              >
                <SelectTrigger className="w-[80px]">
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
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(1)}
              disabled={pagination.page === 1}
            >
              <ChevronsLeft className="h-4 w-4" />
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
                let pageNum;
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
                    className="w-9"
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
              disabled={pagination.page === pagination.totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.totalPages)}
              disabled={pagination.page === pagination.totalPages}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {editServer && (
        <ServerFormDialog
          open={!!editServer}
          onOpenChange={(open) => !open && setEditServer(null)}
          server={editServer}
          onSuccess={() => setEditServer(null)}
        />
      )}

      {testServerId && (
        <TestConnectionDialog
          open={!!testServerId}
          onOpenChange={(open) => !open && setTestServerId(null)}
          serverId={testServerId}
        />
      )}

      {deleteServerId && (
        <DeleteConfirmDialog
          open={!!deleteServerId}
          onOpenChange={(open) => !open && setDeleteServerId(null)}
          serverId={deleteServerId}
          onSuccess={() => setDeleteServerId(null)}
        />
      )}

      <ServerDetailsDialog
        server={detailsServer}
        open={!!detailsServer}
        onOpenChange={(open) => !open && setDetailsServer(null)}
      />
    </div>
  );
}
