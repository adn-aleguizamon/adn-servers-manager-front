import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface AlertFiltersProps {
  filters: Record<string, string>;
  onFiltersChange: (filters: Record<string, string>) => void;
}

export function AlertFilters({ filters, onFiltersChange }: AlertFiltersProps) {
  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value === '__all__' ? '' : value });
  };

  const clearFilters = () => {
    onFiltersChange({ status: 'active' });
  };

  return (
    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
      <Select
        value={filters.type || ''}
        onValueChange={(value) => handleFilterChange('type', value)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Todos los tipos" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los tipos</SelectItem>
          <SelectItem value="backup_missing">Backup Faltante</SelectItem>
          <SelectItem value="backup_failed">Backup Fallido</SelectItem>
          <SelectItem value="health_critical">Salud Crítica</SelectItem>
          <SelectItem value="health_warning">Advertencia de Salud</SelectItem>
          <SelectItem value="connection_failed">Conexión Fallida</SelectItem>
          <SelectItem value="disk_space_low">Espacio en Disco Bajo</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.severity || ''}
        onValueChange={(value) => handleFilterChange('severity', value)}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Todas las severidades" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas las severidades</SelectItem>
          <SelectItem value="critical">Crítica</SelectItem>
          <SelectItem value="high">Alta</SelectItem>
          <SelectItem value="medium">Media</SelectItem>
          <SelectItem value="low">Baja</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.status || 'active'}
        onValueChange={(value) => handleFilterChange('status', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los estados" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los estados</SelectItem>
          <SelectItem value="active">Activas</SelectItem>
          <SelectItem value="acknowledged">Reconocidas</SelectItem>
          <SelectItem value="resolved">Resueltas</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" onClick={clearFilters} size="sm">
        <X className="mr-2 h-4 w-4" />
        Limpiar
      </Button>
    </div>
  );
}
