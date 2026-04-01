'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Loader2 } from 'lucide-react';
import { ContainerActions } from './container-actions';
import { StatusBadge } from './status-badge';
import { MariaDBStatusBadge } from './mariadb-status-badge';
import { ViewMyCnfModal } from './view-mycnf-modal';

export interface MariaDBContainer {
  id: string;
  clientName: string;
  slug: string;
  port: number;
  containerName: string;
  innodbBufferPoolSize: string;
  memoryLimit: string;
  status: string;
  mariadbStatus: string;
  createdAt: Date;
  server?: {
    id: string;
    name: string;
  };
  template?: {
    id: string;
    name: string;
    configContent: string;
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
    cell: ({ row }) => {
      const template = row.original.template;
      if (!template) return 'Sin plantilla';
      
      return (
        <div className="flex items-center gap-2">
          <span>{template.name}</span>
          <ViewMyCnfModal 
            templateName={template.name}
            configContent={template.configContent}
          />
        </div>
      );
    },
  },
  {
    accessorKey: 'memoryLimit',
    header: 'Memoria C.',
    cell: ({ row }) => <div className="text-center">{row.getValue('memoryLimit')}</div>,
  },
  {
    accessorKey: 'innodbBufferPoolSize',
    header: 'Memoria M.',
    cell: ({ row }) => <div className="text-center">{row.getValue('innodbBufferPoolSize')}</div>,
  },
  {
    accessorKey: 'status',
    header: 'Estado Contenedor',
    cell: ({ row }) => {
      return (
        <StatusBadge
          containerId={row.original.id}
          status={row.getValue('status') as string}
        />
      );
    },
  },
  {
    accessorKey: 'mariadbStatus',
    header: 'Estado MariaDB',
    cell: ({ row }) => {
      return (
        <MariaDBStatusBadge
          containerId={row.original.id}
          mariadbStatus={row.getValue('mariadbStatus') as string}
        />
      );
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
    cell: ({ row }) => (
      <ContainerActions
        containerId={row.original.id}
        containerName={row.original.clientName}
        currentMemory={row.original.memoryLimit}
        currentMycnf={row.original.template?.configContent || ''}
      />
    ),
  },
];
