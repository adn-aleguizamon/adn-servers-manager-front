import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function BackupManagerDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Backup Manager</h1>
          <p className="text-muted-foreground">
            Sistema de monitoreo de backups y salud de bases de datos
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Suspense fallback={<StatsCardSkeleton />}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Cobertura de Backups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">98.5%</div>
              <p className="text-xs text-muted-foreground">
                de bases de datos con backup
              </p>
            </CardContent>
          </Card>
        </Suspense>

        <Suspense fallback={<StatsCardSkeleton />}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Bases de Datos Críticas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">5</div>
              <p className="text-xs text-muted-foreground">
                requieren atención inmediata
              </p>
            </CardContent>
          </Card>
        </Suspense>

        <Suspense fallback={<StatsCardSkeleton />}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Bases de Datos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,247</div>
              <p className="text-xs text-muted-foreground">
                activas en monitoreo
              </p>
            </CardContent>
          </Card>
        </Suspense>

        <Suspense fallback={<StatsCardSkeleton />}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Último Inventario
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Hace 2h</div>
              <p className="text-xs text-muted-foreground">
                ✅ Completado exitosamente
              </p>
            </CardContent>
          </Card>
        </Suspense>
      </div>

      {/* Placeholder para más contenido */}
      <Card>
        <CardHeader>
          <CardTitle>Próximamente</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Gráficos de cobertura, lista de bases de datos con issues, y más...
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function StatsCardSkeleton() {
  return (
    <Card>
      <CardHeader className="space-y-0 pb-2">
        <Skeleton className="h-4 w-[140px]" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-[100px] mb-2" />
        <Skeleton className="h-3 w-[160px]" />
      </CardContent>
    </Card>
  );
}
