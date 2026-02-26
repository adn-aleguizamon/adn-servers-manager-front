'use client';

import { useEffect, useState } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import cronstrue from 'cronstrue/i18n';
import { addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';

interface CronBuilderProps {
  value: string;
  timezone: string;
  onValueChange: (cron: string) => void;
  onTimezoneChange: (timezone: string) => void;
}

type Frequency = 'daily' | 'weekly' | 'monthly' | 'custom';

const TIMEZONES = [
  { value: 'America/Caracas', label: 'Caracas (VET)' },
  { value: 'America/New_York', label: 'New York (EST)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PST)' },
  { value: 'Europe/Madrid', label: 'Madrid (CET)' },
  { value: 'UTC', label: 'UTC' },
];

const WEEKDAYS = [
  { value: '1', label: 'Lunes' },
  { value: '2', label: 'Martes' },
  { value: '3', label: 'Miércoles' },
  { value: '4', label: 'Jueves' },
  { value: '5', label: 'Viernes' },
  { value: '6', label: 'Sábado' },
  { value: '0', label: 'Domingo' },
];

export function CronBuilder({
  value,
  timezone,
  onValueChange,
  onTimezoneChange,
}: CronBuilderProps) {
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [hour, setHour] = useState('2');
  const [minute, setMinute] = useState('0');
  const [dayOfWeek, setDayOfWeek] = useState('1');
  const [dayOfMonth, setDayOfMonth] = useState('1');
  const [customCron, setCustomCron] = useState('');

  useEffect(() => {
    if (!value || value === customCron) return;

    const parts = value.split(' ');
    if (parts.length !== 5) return;

    const [min, hr, day, , dow] = parts;

    setMinute(min);
    setHour(hr);

    if (day === '*' && dow === '*') {
      setFrequency('daily');
    } else if (day === '*' && dow !== '*') {
      setFrequency('weekly');
      setDayOfWeek(dow);
    } else if (day !== '*' && dow === '*') {
      setFrequency('monthly');
      setDayOfMonth(day);
    } else {
      setFrequency('custom');
      setCustomCron(value);
    }
  }, [value, customCron]);

  useEffect(() => {
    let newCron = '';

    switch (frequency) {
      case 'daily':
        newCron = `${minute} ${hour} * * *`;
        break;
      case 'weekly':
        newCron = `${minute} ${hour} * * ${dayOfWeek}`;
        break;
      case 'monthly':
        newCron = `${minute} ${hour} ${dayOfMonth} * *`;
        break;
      case 'custom':
        newCron = customCron;
        break;
    }

    if (newCron && newCron !== value) {
      onValueChange(newCron);
    }
  }, [frequency, hour, minute, dayOfWeek, dayOfMonth, customCron, value, onValueChange]);

  const getNextExecutions = (cronExpression: string): string[] => {
    try {
      const now = new Date();
      const executions: string[] = [];
      const [min, hr, day, month, dow] = cronExpression.split(' ');

      for (let i = 0; i < 3; i++) {
        const nextDate = addDays(now, i);
        const nextHour = parseInt(hr);
        const nextMinute = parseInt(min);

        nextDate.setHours(nextHour, nextMinute, 0, 0);

        if (frequency === 'weekly') {
          const targetDay = parseInt(dow);
          const currentDay = nextDate.getDay();
          const daysUntilTarget = (targetDay - currentDay + 7) % 7;
          nextDate.setDate(nextDate.getDate() + daysUntilTarget + i * 7);
        } else if (frequency === 'monthly') {
          nextDate.setDate(parseInt(day));
          nextDate.setMonth(now.getMonth() + i);
        }

        executions.push(
          format(nextDate, "dd/MM/yyyy HH:mm 'hs'", { locale: es })
        );
      }

      return executions;
    } catch {
      return [];
    }
  };

  const nextExecutions = getNextExecutions(value);

  let cronDescription = '';
  try {
    cronDescription = cronstrue.toString(value, { locale: 'es', use24HourTimeFormat: true });
  } catch {
    cronDescription = 'Expresión cron inválida';
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="frequency">Frecuencia</Label>
          <Select value={frequency} onValueChange={(v) => setFrequency(v as Frequency)}>
            <SelectTrigger id="frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Diario</SelectItem>
              <SelectItem value="weekly">Semanal</SelectItem>
              <SelectItem value="monthly">Mensual</SelectItem>
              <SelectItem value="custom">Personalizado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="timezone">Zona horaria</Label>
          <Select value={timezone} onValueChange={onTimezoneChange}>
            <SelectTrigger id="timezone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONES.map((tz) => (
                <SelectItem key={tz.value} value={tz.value}>
                  {tz.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {frequency !== 'custom' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="hour">Hora</Label>
            <Select value={hour} onValueChange={setHour}>
              <SelectTrigger id="hour">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }, (_, i) => (
                  <SelectItem key={i} value={i.toString()}>
                    {i.toString().padStart(2, '0')}:00
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {frequency === 'weekly' && (
            <div className="space-y-2">
              <Label htmlFor="dayOfWeek">Día de la semana</Label>
              <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                <SelectTrigger id="dayOfWeek">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEEKDAYS.map((day) => (
                    <SelectItem key={day.value} value={day.value}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {frequency === 'monthly' && (
            <div className="space-y-2">
              <Label htmlFor="dayOfMonth">Día del mes</Label>
              <Select value={dayOfMonth} onValueChange={setDayOfMonth}>
                <SelectTrigger id="dayOfMonth">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 28 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      )}

      {frequency === 'custom' && (
        <div className="space-y-2">
          <Label htmlFor="customCron">Expresión cron personalizada</Label>
          <Input
            id="customCron"
            value={customCron}
            onChange={(e) => setCustomCron(e.target.value)}
            placeholder="0 2 * * *"
          />
        </div>
      )}

      <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
        <div className="text-sm">
          <span className="font-medium">Expresión cron:</span>{' '}
          <code className="bg-muted px-2 py-1 rounded">{value}</code>
        </div>
        <div className="text-sm text-muted-foreground">{cronDescription}</div>
      </div>

      {nextExecutions.length > 0 && (
        <div className="space-y-2">
          <Label>Próximas 3 ejecuciones:</Label>
          <ul className="text-sm space-y-1 text-muted-foreground">
            {nextExecutions.map((execution, index) => (
              <li key={index}>• {execution}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
