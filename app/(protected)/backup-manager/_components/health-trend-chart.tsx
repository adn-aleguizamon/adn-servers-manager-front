'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface HealthTrendChartProps {
  data?: Array<{ date: string; healthy: number; warning: number; critical: number }>;
}

export function HealthTrendChart({ data }: HealthTrendChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendencia de Salud (Últimos 30 días)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="healthy" 
              stroke="#10b981" 
              name="Saludables"
            />
            <Line 
              type="monotone" 
              dataKey="warning" 
              stroke="#f59e0b" 
              name="Advertencias"
            />
            <Line 
              type="monotone" 
              dataKey="critical" 
              stroke="#ef4444" 
              name="Críticas"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
