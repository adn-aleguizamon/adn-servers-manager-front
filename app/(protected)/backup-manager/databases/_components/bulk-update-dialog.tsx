'use client';

import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateDatabasesBulk } from '@/lib/api/backup-manager';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface BulkUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedIds: string[];
  onSuccess: () => void;
}

export function BulkUpdateDialog({
  open,
  onOpenChange,
  selectedIds,
  onSuccess,
}: BulkUpdateDialogProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      priority: '__no_change__',
      monitoringEnabled: '__no_change__',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: { priority?: string; monitoringEnabled?: string }) => {
      const updateData: Record<string, unknown> = {};
      if (data.priority && data.priority !== '__no_change__') updateData.priority = data.priority;
      if (data.monitoringEnabled && data.monitoringEnabled !== '__no_change__')
        updateData.monitoringEnabled = data.monitoringEnabled === 'true';

      return updateDatabasesBulk(selectedIds, updateData);
    },
    onSuccess: () => {
      toast.success('Bases de datos actualizadas', {
        description: `${selectedIds.length} bases de datos actualizadas exitosamente.`,
      });
      queryClient.invalidateQueries({ queryKey: ['databases'] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast.error('Error', {
        description: error.message || 'Ocurrió un error al actualizar las bases de datos.',
      });
    },
  });

  const onSubmit = (data: { priority?: string; monitoringEnabled?: string }) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Actualizar {selectedIds.length} bases de datos</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="priority">Prioridad</Label>
            <Select
              value={watch('priority')}
              onValueChange={(value) => setValue('priority', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sin cambios" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__no_change__">Sin cambios</SelectItem>
                <SelectItem value="low">Baja</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="critical">Crítica</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="monitoringEnabled">Monitoreo</Label>
            <Select
              value={watch('monitoringEnabled')}
              onValueChange={(value) => setValue('monitoringEnabled', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sin cambios" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__no_change__">Sin cambios</SelectItem>
                <SelectItem value="true">Habilitado</SelectItem>
                <SelectItem value="false">Deshabilitado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Actualizar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
