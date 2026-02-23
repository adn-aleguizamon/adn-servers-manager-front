'use client';

import { AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface NetcupConnectionStatusProps {
  onConnect: () => void;
}

export function NetcupConnectionStatus({ onConnect }: NetcupConnectionStatusProps) {
  return (
    <Alert variant="destructive" className="mb-6">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Netcup no está conectado</AlertTitle>
      <AlertDescription className="mt-2 flex flex-col gap-4">
        <p>
          Para usar el sistema de snapshots automáticos, necesitas conectar tu cuenta de Netcup.
        </p>
        <div>
          <Button onClick={onConnect} variant="outline" size="sm">
            🔗 Conectar con Netcup
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
