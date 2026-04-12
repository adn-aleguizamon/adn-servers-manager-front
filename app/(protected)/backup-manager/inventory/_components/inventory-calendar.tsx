'use client';

import { InventoryCycle } from '@/lib/api/backup-manager';
import { Calendar } from '@/components/ui/calendar';
import { InventoryDetails } from './inventory-details';
import { es } from 'date-fns/locale';

interface InventoryCalendarProps {
  cycles: InventoryCycle[];
  selectedDate: Date | null;
  onDateSelect: (date: Date | null) => void;
}

export function InventoryCalendar({
  cycles,
  selectedDate,
  onDateSelect,
}: InventoryCalendarProps) {
  const getCycleForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return cycles.find((cycle) => {
      const cycleDate = new Date(cycle.inventoryDate).toISOString().split('T')[0];
      return cycleDate === dateStr;
    });
  };

  const datesWithInventory = cycles.map((cycle) => new Date(cycle.inventoryDate));

  const handleDateSelect = (date: Date | undefined) => {
    onDateSelect(date || null);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate || undefined}
          onSelect={handleDateSelect}
          locale={es}
          modifiers={{
            hasInventory: datesWithInventory,
          }}
          modifiersClassNames={{
            hasInventory: 'font-bold text-primary',
          }}
          className="rounded-md border"
        />
      </div>

      <div>
        {selectedDate ? (
          <InventoryDetails
            date={selectedDate}
            cycle={getCycleForDate(selectedDate) || null}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">
              Selecciona una fecha para ver los detalles del inventario
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
