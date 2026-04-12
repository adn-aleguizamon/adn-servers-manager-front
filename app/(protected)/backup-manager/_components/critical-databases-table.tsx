import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { HealthStatusBadge } from '@/components/backup-manager/health-status-badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Database } from '@/lib/api/backup-manager';

interface CriticalDatabasesTableProps {
  databases: Database[];
}

export function CriticalDatabasesTable({ databases }: CriticalDatabasesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Bases de Datos Críticas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {databases.map((db) => (
            <Alert key={db.id} variant="destructive">
              <AlertDescription className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <div className="font-medium">{db.databaseName}</div>
                    <div className="text-xs">{db.server?.name}</div>
                  </div>
                  <HealthStatusBadge status={db.healthStatus} />
                </div>
                <Link href={`/backup-manager/databases/${db.id}`}>
                  <Button variant="outline" size="sm">
                    Ver Detalles
                  </Button>
                </Link>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
