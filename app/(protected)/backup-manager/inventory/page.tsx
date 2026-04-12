'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInventoryCycles, getLatestInventory } from '@/lib/api/backup-manager';
import { InventoryCalendar } from './_components/inventory-calendar';
import { ManualInventoryButton } from './_components/manual-inventory-button';
import { InventoryStats } from './_components/inventory-stats';

export default function InventoryPage() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data: cycles } = useQuery({
    queryKey: ['inventory-cycles'],
    queryFn: () => getInventoryCycles({ limit: 100 }),
  });

  const { data: latest } = useQuery({
    queryKey: ['latest-inventory'],
    queryFn: getLatestInventory,
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Inventario Diario</h1>
          <p className="text-muted-foreground">
            Auditoría diaria de backups y health checks
          </p>
        </div>
        <ManualInventoryButton />
      </div>

      {latest && <InventoryStats cycle={latest} />}

      <InventoryCalendar
        cycles={cycles?.data || []}
        selectedDate={selectedDate}
        onDateSelect={setSelectedDate}
      />
    </div>
  );
}
