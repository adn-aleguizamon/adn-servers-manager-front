import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';

interface DatabaseFiltersProps {
  filters: Record<string, string>;
  onFiltersChange: (filters: Record<string, string>) => void;
}

export function DatabaseFilters({ filters, onFiltersChange }: DatabaseFiltersProps) {
  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value === '__all__' ? '' : value });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="flex flex-wrap gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="flex-1 min-w-[200px] relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre..."
          value={filters.search || ''}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="pl-10"
        />
      </div>

      <Select
        value={filters.status || ''}
        onValueChange={(value) => handleFilterChange('status', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los estados" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los estados</SelectItem>
          <SelectItem value="active">Activo</SelectItem>
          <SelectItem value="inactive">Inactivo</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.healthStatus || ''}
        onValueChange={(value) => handleFilterChange('healthStatus', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todas las saludes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas las saludes</SelectItem>
          <SelectItem value="healthy">Saludable</SelectItem>
          <SelectItem value="warning">Advertencia</SelectItem>
          <SelectItem value="critical">Crítico</SelectItem>
          <SelectItem value="unknown">Desconocido</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.priority || ''}
        onValueChange={(value) => handleFilterChange('priority', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todas las prioridades" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todas las prioridades</SelectItem>
          <SelectItem value="low">Baja</SelectItem>
          <SelectItem value="normal">Normal</SelectItem>
          <SelectItem value="high">Alta</SelectItem>
          <SelectItem value="critical">Crítica</SelectItem>
        </SelectContent>
      </Select>

      {Object.keys(filters).length > 0 && (
        <Button variant="outline" onClick={clearFilters} size="sm">
          <X className="mr-2 h-4 w-4" />
          Limpiar
        </Button>
      )}
    </div>
  );
}
