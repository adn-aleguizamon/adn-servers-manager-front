'use client';

import { useState } from 'react';
import { DatabaseServer } from '@/lib/api/backup-manager';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { MoreHorizontal, TestTube, Pencil, Trash, Loader2, Info } from 'lucide-react';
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
  onFiltersChange: (filters: Record<string, unknown>) => void;
}

export function ServersTable({
  data,
  isLoading,
  pagination,
  onPageChange,
}: ServersTableProps) {
  const [editServer, setEditServer] = useState<DatabaseServer | null>(null);
  const [detailsServer, setDetailsServer] = useState<DatabaseServer | null>(null);
  const [testServerId, setTestServerId] = useState<string | null>(null);
  const [deleteServerId, setDeleteServerId] = useState<string | null>(null);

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
              <TableHead>Nombre</TableHead>
              <TableHead>Engine</TableHead>
              <TableHead>Host</TableHead>
              <TableHead>Puerto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Monitoreo</TableHead>
              <TableHead>Backup</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  No hay servidores registrados
                </TableCell>
              </TableRow>
            ) : (
              data.map((server) => (
                <TableRow key={server.id}>
                  <TableCell className="font-medium">{server.name}</TableCell>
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

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {data.length} de {pagination.total} servidores
          </div>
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
              disabled={pagination.page === pagination.totalPages}
            >
              Siguiente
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
