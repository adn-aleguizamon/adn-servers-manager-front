'use client';

import { ConfigForm } from '@/components/snapshots/config-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NewConfigPage() {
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
          <h1 className="text-3xl font-bold">SM - Nueva configuración de snapshot</h1>
        </div>
        <p className="text-muted-foreground mt-2">
          Configura un snapshot automático para un servidor Netcup
        </p>
      </div>

      <div className="rounded-lg border bg-card p-6 max-w-3xl">
        <ConfigForm mode="create" />
      </div>
    </div>
  );
}
