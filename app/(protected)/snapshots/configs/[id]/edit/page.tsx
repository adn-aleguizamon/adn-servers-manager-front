'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ConfigForm } from '@/components/snapshots/config-form';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { snapshotConfigService } from '@/services/snapshot-config.service';
import { queryKeys } from '@/lib/query-keys';

interface EditConfigPageProps {
  params: Promise<{ id: string }>;
}

export default function EditConfigPage({ params }: EditConfigPageProps) {
  const { id } = use(params);

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.snapshotConfigs.detail(id),
    queryFn: () => snapshotConfigService.getById(id),
  });

  if (isLoading) {
    return (
      <div className="py-3">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-3">
        <Link href="/snapshots?tab=configurations">
          <Button variant="ghost" size="sm" className="mb-3">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a configuraciones
          </Button>
        </Link>
        <Alert variant="destructive" className="max-w-3xl">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            No se pudo cargar la configuración. Por favor, intenta nuevamente.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-3">
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <Link href="/snapshots?tab=configurations">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Volver a configuraciones</span>
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">SM - Editar configuración</h1>
        </div>
        <p className="text-muted-foreground mt-2">
          {data.netcupServerName} ({data.netcupServerId})
        </p>
      </div>

      <div className="rounded-lg border bg-card p-6 max-w-3xl">
        <ConfigForm mode="edit" initialData={data} />
      </div>
    </div>
  );
}
