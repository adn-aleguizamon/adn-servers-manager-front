'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ServerSelector } from './server-selector';
import { CronBuilder } from './cron-builder';
import { snapshotConfigService } from '@/services/snapshot-config.service';
import { queryKeys } from '@/lib/query-keys';
import { ApiError } from '@/services/api';
import type { SnapshotConfig } from '@/services/snapshot-config.service';

const configSchema = z.object({
  netcupServerId: z.number({
    message: 'Selecciona un servidor',
  }),
  schedule: z.string().min(1, 'La programación es requerida'),
  timezone: z.string(),
  diskName: z.string().optional(),
  onlineSnapshot: z.boolean(),
  shutdownBefore: z.boolean(),
  startupAfter: z.boolean(),
  retentionDays: z.number().min(1).max(365),
  maxSnapshots: z.number().min(1).max(50),
  description: z.string().optional(),
}).refine(
  (data) => {
    // diskName es requerido solo si NO es snapshot online
    if (!data.onlineSnapshot && !data.diskName) {
      return false;
    }
    return true;
  },
  {
    message: 'El disco es requerido para snapshots offline',
    path: ['diskName'],
  }
);

type ConfigFormData = z.infer<typeof configSchema>;

interface ConfigFormProps {
  mode: 'create' | 'edit';
  initialData?: SnapshotConfig;
}

export function ConfigForm({ mode, initialData }: ConfigFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ConfigFormData>({
    resolver: zodResolver(configSchema),
    defaultValues: initialData
      ? {
          netcupServerId: initialData.netcupServerId,
          schedule: initialData.schedule,
          timezone: initialData.timezone,
          diskName: initialData.diskName || undefined,
          onlineSnapshot: initialData.onlineSnapshot,
          shutdownBefore: initialData.shutdownBefore,
          startupAfter: initialData.startupAfter,
          retentionDays: initialData.retentionDays,
          maxSnapshots: initialData.maxSnapshots,
          description: initialData.description || '',
        }
      : {
          schedule: '0 2 * * *',
          timezone: 'America/Caracas',
          diskName: 'vda',
          onlineSnapshot: false,
          shutdownBefore: true,
          startupAfter: true,
          retentionDays: 30,
          maxSnapshots: 10,
          description: '',
        },
  });

  const onlineSnapshot = watch('onlineSnapshot');
  const schedule = watch('schedule');
  const timezone = watch('timezone');

  useEffect(() => {
    if (onlineSnapshot) {
      setValue('diskName', undefined);
      setValue('shutdownBefore', false);
      setValue('startupAfter', false);
    } else if (!watch('diskName')) {
      // Si se desactiva online y no hay disco, poner default
      setValue('diskName', 'vda');
    }
  }, [onlineSnapshot, setValue, watch]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const createMutation = useMutation({
    mutationFn: (data: ConfigFormData) => snapshotConfigService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success('Configuración creada exitosamente');
      router.push('/snapshots?tab=configurations');
    },
    onError: (error: ApiError) => {
      // 409 errors are handled globally, only show toast for other errors
      if (error.status && ![401, 403, 409, 503].includes(error.status)) {
        toast.error(error.message || 'Error al crear la configuración', { duration: 5000 });
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: ConfigFormData) =>
      snapshotConfigService.update(initialData!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.snapshotConfigs.detail(initialData!.id),
      });
      toast.success('Configuración actualizada exitosamente');
      router.push('/snapshots?tab=configurations');
    },
    onError: (error: ApiError) => {
      // Only show toast for errors not handled globally
      if (error.status && ![401, 403, 409, 503].includes(error.status)) {
        toast.error(error.message || 'Error al actualizar la configuración', { duration: 5000 });
      }
    },
  });

  const onSubmit = (data: ConfigFormData) => {
    if (mode === 'create') {
      createMutation.mutate(data);
    } else {
      const { netcupServerId, ...updateData } = data;
      updateMutation.mutate(updateData as ConfigFormData);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {mode === 'create' && (
        <div className="space-y-2">
          <Label htmlFor="netcupServerId">
            Servidor Netcup <span className="text-destructive">*</span>
          </Label>
          <ServerSelector
            value={watch('netcupServerId')}
            onValueChange={(value) => setValue('netcupServerId', value, { shouldValidate: true })}
          />
          {errors.netcupServerId && (
            <p className="text-sm text-destructive">{errors.netcupServerId.message}</p>
          )}
        </div>
      )}

      {mode === 'edit' && initialData && (
        <div className="rounded-lg border bg-muted/30 p-4">
          <div className="text-sm font-semibold text-foreground">Servidor</div>
          <div className="text-base font-medium mt-1">
            {initialData.netcupServerName} <span className="text-muted-foreground">({initialData.netcupServerId})</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            El servidor no puede ser modificado después de crear la configuración
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label>
          Programación <span className="text-destructive">*</span>
        </Label>
        <CronBuilder
          value={schedule}
          timezone={timezone}
          onValueChange={(value) => setValue('schedule', value, { shouldValidate: true })}
          onTimezoneChange={(value) => setValue('timezone', value)}
        />
        {errors.schedule && (
          <p className="text-sm text-destructive">{errors.schedule.message}</p>
        )}
      </div>

      <div className="space-y-4">
        <div className="pb-2 border-b">
          <h3 className="text-base font-semibold">Configuración del Snapshot</h3>
        </div>
        <div className="space-y-4 rounded-lg border bg-muted/20 p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="onlineSnapshot">Snapshot online</Label>
              <p className="text-sm text-muted-foreground">
                Crear snapshot sin apagar el servidor (todos los discos)
              </p>
            </div>
            <Switch
              id="onlineSnapshot"
              checked={watch('onlineSnapshot')}
              onCheckedChange={(checked) => setValue('onlineSnapshot', checked)}
            />
          </div>

          {!onlineSnapshot && (
            <div className="space-y-2">
              <Label htmlFor="diskName">Disco <span className="text-destructive">*</span></Label>
              <Select
                value={watch('diskName') || 'vda'}
                onValueChange={(value) => setValue('diskName', value)}
              >
                <SelectTrigger id="diskName">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vda">vda</SelectItem>
                  <SelectItem value="vdb">vdb</SelectItem>
                  <SelectItem value="vdc">vdc</SelectItem>
                </SelectContent>
              </Select>
              {errors.diskName && (
                <p className="text-sm text-destructive">{errors.diskName.message}</p>
              )}
            </div>
          )}

          {onlineSnapshot && (
            <div className="rounded-md bg-blue-50 dark:bg-blue-950/20 p-3 border border-blue-200 dark:border-blue-900">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                <strong>Nota:</strong> Los snapshots online incluyen automáticamente todos los discos del servidor.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="shutdownBefore">Apagar servidor antes</Label>
              <p className="text-sm text-muted-foreground">
                Apagar el servidor antes de crear el snapshot
              </p>
            </div>
            <Switch
              id="shutdownBefore"
              checked={watch('shutdownBefore')}
              onCheckedChange={(checked) => setValue('shutdownBefore', checked)}
              disabled={onlineSnapshot}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="startupAfter">Encender servidor después</Label>
              <p className="text-sm text-muted-foreground">
                Encender el servidor después de crear el snapshot
              </p>
            </div>
            <Switch
              id="startupAfter"
              checked={watch('startupAfter')}
              onCheckedChange={(checked) => setValue('startupAfter', checked)}
              disabled={onlineSnapshot}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="pb-2 border-b">
          <h3 className="text-base font-semibold">Retención</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="retentionDays">Días de retención</Label>
            <Input
              id="retentionDays"
              type="number"
              min={1}
              max={365}
              {...register('retentionDays', { valueAsNumber: true })}
            />
            {errors.retentionDays && (
              <p className="text-sm text-destructive">{errors.retentionDays.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxSnapshots">Máximo de snapshots</Label>
            <Input
              id="maxSnapshots"
              type="number"
              min={1}
              max={50}
              {...register('maxSnapshots', { valueAsNumber: true })}
            />
            {errors.maxSnapshots && (
              <p className="text-sm text-destructive">{errors.maxSnapshots.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="pb-2 border-b">
          <h3 className="text-base font-semibold">Descripción</h3>
        </div>
        <div className="space-y-2">
          <Label htmlFor="description" className="text-muted-foreground">Opcional</Label>
          <Textarea
            id="description"
            placeholder="Ej: Backup nocturno del servidor NUBE11"
            rows={3}
            {...register('description')}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/snapshots?tab=configurations')}
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === 'create' ? 'Crear configuración' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  );
}
