'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Activity, RefreshCw, FileEdit } from 'lucide-react';

export interface MariaDBContainer {
  id: string;
  clientName: string;
  slug: string;
  port: number;
  containerName: string;
  innodbBufferPoolSize: string;
  memoryLimit: string;
  status: string;
  createdAt: Date;
  server?: {
    id: string;
    name: string;
  };
  template?: {
    id: string;
    name: string;
  };
}

export const containersColumns: ColumnDef<MariaDBContainer>[] = [
  {
    accessorKey: 'clientName',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Cliente
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
  },
  {
    accessorKey: 'server.name',
    header: 'Servidor',
    cell: ({ row }) => row.original.server?.name || 'Desconocido',
  },
  {
    accessorKey: 'port',
    header: 'Puerto',
    cell: ({ row }) => <div className="text-center font-mono">{row.getValue('port')}</div>,
  },
  {
    accessorKey: 'template.name',
    header: 'Plantilla',
    cell: ({ row }) => row.original.template?.name || 'Sin plantilla',
  },
  {
    accessorKey: 'memoryLimit',
    header: 'Memoria',
    cell: ({ row }) => <div className="text-center">{row.getValue('memoryLimit')}</div>,
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      const variant = status === 'running' ? 'default' : 'secondary';
      return <Badge variant={variant}>{status}</Badge>;
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Fecha Creación
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return new Date(row.getValue('createdAt')).toLocaleString('es-ES');
    },
  },
  {
    id: 'actions',
    header: 'Acciones',
    cell: ({ row }) => {
      return (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            title="Actualizar my.cnf"
          >
            <FileEdit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Ping/Status Docker"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Health Check MariaDB"
          >
            <Activity className="h-4 w-4" />
          </Button>
        </div>
      );
    },
  },
];
