'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { testDatabaseServerConnection } from '@/lib/api/backup-manager';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

interface TestConnectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serverId: string;
}

export function TestConnectionDialog({
  open,
  onOpenChange,
  serverId,
}: TestConnectionDialogProps) {
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const mutation = useMutation({
    mutationFn: () => testDatabaseServerConnection(serverId),
    onSuccess: (data) => {
      setResult({
        success: data.success || true,
        message: data.message || 'Conexión exitosa',
      });
    },
    onError: (error: Error) => {
      setResult({
        success: false,
        message: error.message || 'Error al conectar con el servidor',
      });
    },
  });

  const handleTest = () => {
    setResult(null);
    mutation.mutate();
  };

  const handleClose = () => {
    setResult(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Test de Conexión</DialogTitle>
          <DialogDescription>
            Verifica la conectividad con el servidor de base de datos
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!result && !mutation.isPending && (
            <p className="text-sm text-muted-foreground">
              Haz clic en el botón para probar la conexión con el servidor.
            </p>
          )}

          {mutation.isPending && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {result && (
            <Alert variant={result.success ? 'default' : 'destructive'}>
              <div className="flex items-start gap-2">
                {result.success ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
                <AlertDescription>{result.message}</AlertDescription>
              </div>
            </Alert>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleClose}>
              Cerrar
            </Button>
            {!result && (
              <Button onClick={handleTest} disabled={mutation.isPending}>
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Probar Conexión
              </Button>
            )}
            {result && !result.success && (
              <Button onClick={handleTest}>Reintentar</Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
