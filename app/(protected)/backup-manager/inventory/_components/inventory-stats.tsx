import { InventoryCycle } from '@/lib/api/backup-manager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, CheckCircle, XCircle, Calendar } from 'lucide-react';

interface InventoryStatsProps {
  cycle: InventoryCycle;
}

export function InventoryStats({ cycle }: InventoryStatsProps) {
  const coveragePercentage = cycle.totalDatabases > 0
    ? ((cycle.databasesWithBackup / cycle.totalDatabases) * 100).toFixed(1)
    : '0';

  const healthPercentage = cycle.totalDatabases > 0
    ? ((cycle.healthyDatabases / cycle.totalDatabases) * 100).toFixed(1)
    : '0';

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Bases de Datos</CardTitle>
          <Database className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{cycle.totalDatabases}</div>
          <p className="text-xs text-muted-foreground">
            Inventariadas
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Cobertura de Backups</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {coveragePercentage}%
          </div>
          <p className="text-xs text-muted-foreground">
            {cycle.databasesWithBackup} con backup
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sin Backup</CardTitle>
          <XCircle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {cycle.databasesWithoutBackup}
          </div>
          <p className="text-xs text-muted-foreground">
            Requieren atención
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Salud General</CardTitle>
          <Calendar className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">
            {healthPercentage}%
          </div>
          <p className="text-xs text-muted-foreground">
            {cycle.healthyDatabases} saludables
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
