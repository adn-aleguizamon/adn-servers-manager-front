'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, Eye } from 'lucide-react';
import { ContainerCreationJob } from '@/services/container-creation.service';
import { useRouter } from 'next/navigation';

export const jobsColumns: ColumnDef<ContainerCreationJob>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => (
      <div className="font-mono text-xs">{(row.getValue('id') as string).substring(0, 8)}</div>
    ),
  },
  {
    id: 'serverName',
    accessorFn: (row) => row.server?.name,
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Servidor
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => row.original.server?.name || 'Desconocido',
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      const variants: Record<string, any> = {
        completed: 'default',
        completed_with_errors: 'secondary',
        failed: 'destructive',
        processing: 'default',
        pending: 'outline',
      };
      const labels: Record<string, string> = {
        completed: 'Completado',
        completed_with_errors: 'Con errores',
        failed: 'Fallido',
        processing: 'Procesando',
        pending: 'Pendiente',
      };
      return <Badge variant={variants[status] || 'outline'}>{labels[status] || status}</Badge>;
    },
  },
  {
    accessorKey: 'totalContainers',
    header: 'Total',
    cell: ({ row }) => <div className="text-center">{row.getValue('totalContainers')}</div>,
  },
  {
    accessorKey: 'createdCount',
    header: 'Creados',
    cell: ({ row }) => (
      <div className="text-center text-green-600 font-semibold">
        {row.getValue('createdCount')}
      </div>
    ),
  },
  {
    accessorKey: 'failedCount',
    header: 'Fallidos',
    cell: ({ row }) => (
      <div className="text-center text-red-600 font-semibold">
        {row.getValue('failedCount')}
      </div>
    ),
  },
  {
    accessorKey: 'skippedCount',
    header: 'Omitidos',
    cell: ({ row }) => (
      <div className="text-center text-yellow-600 font-semibold">
        {row.getValue('skippedCount')}
      </div>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Fecha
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
      const router = useRouter();
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push(`/container-creation/jobs/${row.original.id}`)}
        >
          <Eye className="h-4 w-4 mr-2" />
          Ver Detalles
        </Button>
      );
    },
  },
];
