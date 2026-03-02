'use client';

import { ConfigForm } from '@/components/snapshots/config-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NewConfigPage() {
  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <div className="mb-6">
        <Link href="/snapshots?tab=configurations">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a configuraciones
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">SM - Nueva configuración de snapshot</h1>
        <p className="text-muted-foreground mt-2">
          Configura un snapshot automático para un servidor Netcup
        </p>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <ConfigForm mode="create" />
      </div>
    </div>
  );
}
