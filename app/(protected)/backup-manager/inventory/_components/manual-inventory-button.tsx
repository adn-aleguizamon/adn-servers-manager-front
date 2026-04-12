'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PlayCircle, Loader2 } from 'lucide-react';
import { createInventoryCycle } from '@/lib/api/backup-manager';
import { toast } from 'sonner';

export function ManualInventoryButton() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      return createInventoryCycle({
        inventoryDate: today,
        triggeredBy: 'manual',
      });
    },
    onSuccess: () => {
      toast.success('Inventario iniciado', {
        description: 'El proceso de inventario se está ejecutando...',
      });
      queryClient.invalidateQueries({ queryKey: ['inventory-cycles'] });
      queryClient.invalidateQueries({ queryKey: ['latest-inventory'] });
    },
    onError: (error: Error) => {
      toast.error('Error', {
        description: error.message || 'No se pudo iniciar el inventario.',
      });
    },
  });

  return (
    <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
      {mutation.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Ejecutando...
        </>
      ) : (
        <>
          <PlayCircle className="mr-2 h-4 w-4" />
          Ejecutar Inventario
        </>
      )}
    </Button>
  );
}
