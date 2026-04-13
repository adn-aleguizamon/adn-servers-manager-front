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

interface BackupFiltersProps {
  filters: Record<string, string>;
  onFiltersChange: (filters: Record<string, string>) => void;
}

export function BackupFilters({ filters, onFiltersChange }: BackupFiltersProps) {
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
          placeholder="Buscar base de datos..."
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
          <SelectItem value="success">Exitoso</SelectItem>
          <SelectItem value="failed">Fallido</SelectItem>
          <SelectItem value="in_progress">En progreso</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.backupType || ''}
        onValueChange={(value) => handleFilterChange('backupType', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los tipos" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los tipos</SelectItem>
          <SelectItem value="full">Completo</SelectItem>
          <SelectItem value="incremental">Incremental</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.source || ''}
        onValueChange={(value) => handleFilterChange('source', value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Todos los orígenes" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">Todos los orígenes</SelectItem>
          <SelectItem value="container">Contenedor</SelectItem>
          <SelectItem value="external">Externo</SelectItem>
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
