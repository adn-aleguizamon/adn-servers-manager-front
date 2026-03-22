'use client';

import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { ContainersDataTable } from '@/components/containers/containers-data-table';

export default function ContainersPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Contenedores</h1>
          <p className="text-muted-foreground">Gestiona tus contenedores MariaDB</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Escanear Contenedores
          </Button>
        </div>
      </div>

      <ContainersDataTable />
    </div>
  );
}
