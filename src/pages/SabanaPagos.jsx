import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Users, DollarSign, Plus } from 'lucide-react';
import { formatCurrency } from '@/components/utils/creditUtils';

const MONTHS = [
  { value: '0', label: 'Enero' },
  { value: '1', label: 'Febrero' },
  { value: '2', label: 'Marzo' },
  { value: '3', label: 'Abril' },
  { value: '4', label: 'Mayo' },
  { value: '5', label: 'Junio' },
  { value: '6', label: 'Julio' },
  { value: '7', label: 'Agosto' },
  { value: '8', label: 'Septiembre' },
  { value: '9', label: 'Octubre' },
  { value: '10', label: 'Noviembre' },
  { value: '11', label: 'Diciembre' },
];

export default function SabanaPagos() {
  const currentMonth = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.toString());

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  // Calculate clients reaching month 24 by month
  const chartData = useMemo(() => {
    const monthLabels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    
    return monthLabels.map((label, monthIndex) => {
      const clientsInMonth = credits.filter(credit => {
        if (!credit.start_date || credit.status !== 'Autorizado') return false;
        const startDate = new Date(credit.start_date);
        const month24Date = new Date(startDate);
        month24Date.setMonth(month24Date.getMonth() + 24);
        return month24Date.getMonth() === monthIndex;
      }).length;

      return { name: label, clientes: clientsInMonth };
    });
  }, [credits]);

  // Get clients for selected month (reaching 24 months)
  const clientsForMonth = useMemo(() => {
    return credits.filter(credit => {
      if (!credit.start_date || credit.status !== 'Autorizado') return false;
      const startDate = new Date(credit.start_date);
      const month24Date = new Date(startDate);
      month24Date.setMonth(month24Date.getMonth() + 24);
      return month24Date.getMonth() === parseInt(selectedMonth);
    });
  }, [credits, selectedMonth]);

  const totalAmountForMonth = clientsForMonth.reduce((sum, c) => sum + (c.amount || 0), 0);

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Renovaciones</h1>
        <p className="text-slate-500">Clientes con créditos próximos al mes 24</p>
        <p className="text-xs text-slate-400 mt-1">
          Nota: El mes se calcula a partir de la fecha de primer descuento.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters and Stats */}
        <div className="space-y-4 lg:col-span-1">
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600 mb-2">Filtrar por Mes:</p>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map(month => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <p className="text-xs text-slate-500 uppercase tracking-wide">
                Clientes Mes {MONTHS[parseInt(selectedMonth)].label}
              </p>
              <p className="text-4xl font-bold text-emerald-600 mt-2">
                {clientsForMonth.length}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Clientes que cumplen mes 24
              </p>
              <Link to={createPageUrl('Opportunities')}>
                <Button variant="outline" className="w-full mt-4">
                  Ver Clientes
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <p className="text-xs text-slate-500 uppercase tracking-wide">
                Monto Total Mes {MONTHS[parseInt(selectedMonth)].label}
              </p>
              <p className="text-4xl font-bold text-emerald-600 mt-2">
                {formatCurrency(totalAmountForMonth)}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Monto de créditos que cumplen mes 24
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Table of clients reaching month 24 */}
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Clientes en mes {MONTHS[parseInt(selectedMonth)].label}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : clientsForMonth.length === 0 ? (
                <p className="text-slate-500 text-center py-8">Sin clientes para este mes</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-slate-500">
                        <th className="text-left py-2 pr-4">Cliente</th>
                        <th className="text-left py-2 pr-4">Financiera</th>
                        <th className="text-right py-2">Monto</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientsForMonth.map(credit => {
                        const client = clients.find(c => c.id === credit.client_id);
                        return (
                          <tr key={credit.id} className="border-b hover:bg-slate-50">
                            <td className="py-2 pr-4 font-medium">{client?.full_name || '-'}</td>
                            <td className="py-2 pr-4 text-slate-600">{credit.financiera || '-'}</td>
                            <td className="py-2 text-right font-medium text-emerald-700">{formatCurrency(credit.amount)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Register Historical Credit */}
      <Card className="border-0 shadow-sm">
        <CardContent className="py-6 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900">Registrar Crédito Histórico</h3>
            <p className="text-sm text-slate-500">
              Registrar créditos ya colocados para que aparezcan en la sábana.
            </p>
          </div>
          <Link to={createPageUrl('Clients')}>
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo crédito histórico
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}