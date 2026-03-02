import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { snapshotConfigService, UpdateSnapshotConfigDto } from '@/services/snapshot-config.service';
import { queryKeys } from '@/lib/query-keys';
import { toast } from 'sonner';
import { ApiError } from '@/services/api';

export function useSnapshotConfigs() {
  return useQuery({
    queryKey: queryKeys.snapshotConfigs.all,
    queryFn: () => snapshotConfigService.list(),
  });
}

export function useSnapshotConfig(id: string) {
  return useQuery({
    queryKey: queryKeys.snapshotConfigs.detail(id),
    queryFn: () => snapshotConfigService.getById(id),
    enabled: !!id,
  });
}

export function useToggleSnapshotConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => snapshotConfigService.toggle(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success(data.message);
    },
    onError: (error: ApiError) => {
      // Only show toast for errors not handled globally (non-401, 403, 409, 503)
      if (error.status && ![401, 403, 409, 503].includes(error.status)) {
        toast.error(`Error al cambiar estado: ${error.message}`, { duration: 5000 });
      }
    },
  });
}

export function useUpdateSnapshotConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSnapshotConfigDto }) =>
      snapshotConfigService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success('Configuración actualizada exitosamente');
    },
    onError: (error: ApiError) => {
      // Only show toast for errors not handled globally
      if (error.status && ![401, 403, 409, 503].includes(error.status)) {
        toast.error(`Error al actualizar: ${error.message}`, { duration: 5000 });
      }
    },
  });
}

export function useDeleteSnapshotConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => snapshotConfigService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snapshotConfigs.all });
      toast.success('Configuración eliminada exitosamente');
    },
    onError: (error: ApiError) => {
      // Only show toast for errors not handled globally
      if (error.status && ![401, 403, 409, 503].includes(error.status)) {
        toast.error(`Error al eliminar: ${error.message}`, { duration: 5000 });
      }
    },
  });
}
