'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface ExecutionFiltersProps {
  onFilterChange: (key: 'status' | 'from' | 'to', value: string | undefined) => void;
  onReset: () => void;
  filters: {
    status?: string;
    from?: string;
    to?: string;
  };
}

export function ExecutionFilters({ onFilterChange, onReset, filters }: ExecutionFiltersProps) {
  const hasFilters = filters.status || filters.from || filters.to;

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-4">
      <Select
        value={filters.status || 'all'}
        onValueChange={(value) => onFilterChange('status', value === 'all' ? undefined : value)}
      >
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="COMPLETED">Completado</SelectItem>
          <SelectItem value="FAILED">Fallido</SelectItem>
          <SelectItem value="CANCELLED">Cancelado</SelectItem>
        </SelectContent>
      </Select>

      <Input
        type="date"
        placeholder="Desde"
        value={filters.from || ''}
        onChange={(e) => onFilterChange('from', e.target.value || undefined)}
        className="w-full sm:w-[180px]"
      />

      <Input
        type="date"
        placeholder="Hasta"
        value={filters.to || ''}
        onChange={(e) => onFilterChange('to', e.target.value || undefined)}
        className="w-full sm:w-[180px]"
      />

      {hasFilters && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onReset}
          className="shrink-0"
          title="Limpiar filtros"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
