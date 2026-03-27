import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency } from '@/components/utils/creditUtils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.toString());
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [showTable, setShowTable] = useState(false);

  // Generar años disponibles (año actual -2 hasta +5)
  const YEARS = Array.from({ length: 8 }, (_, i) => {
    const y = currentYear - 2 + i;
    return { value: y.toString(), label: y.toString() };
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  // Get clients for selected month AND year (reaching 24 months)
  const clientsForMonth = useMemo(() => {
    return credits.filter(credit => {
      if (!credit.start_date || credit.status !== 'Autorizado') return false;
      const startDate = new Date(credit.start_date);
      const month24Date = new Date(startDate);
      month24Date.setMonth(month24Date.getMonth() + 24);
      return month24Date.getMonth() === parseInt(selectedMonth) &&
             month24Date.getFullYear() === parseInt(selectedYear);
    });
  }, [credits, selectedMonth, selectedYear]);

  const totalAmountForMonth = clientsForMonth.reduce((sum, c) => sum + (c.amount || 0), 0);

  const isLoading = loadingCredits;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Renovaciones</h1>
        <p className="text-slate-500">Clientes próximos a renovar a partir del mes 24</p>
        <p className="text-xs text-slate-400 mt-1">
          Nota: El mes se calcula a partir de la fecha de primer descuento.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Filters and Stats */}
        <div className="space-y-4 lg:col-span-1">
          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-600 mb-2">Filtrar por Año:</p>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map(year => (
                    <SelectItem key={year.value} value={year.value}>
                      {year.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-600 mb-2 mt-4">Filtrar por Mes:</p>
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
                Clientes {MONTHS[parseInt(selectedMonth)].label} {selectedYear}
              </p>
              <p className="text-4xl font-bold text-emerald-600 mt-2">
                {clientsForMonth.length}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Clientes que cumplen mes 24
              </p>
              <Button variant="outline" className="w-full mt-4" onClick={() => setShowTable(v => !v)}>
                {showTable ? <><ChevronUp className="h-4 w-4 mr-2" />Ocultar</> : <><ChevronDown className="h-4 w-4 mr-2" />Ver Clientes</>}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <p className="text-xs text-slate-500 uppercase tracking-wide">
                Monto Total {MONTHS[parseInt(selectedMonth)].label} {selectedYear}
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
      </div>

      {/* Clients Table */}
      {showTable && (
        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-slate-900 mb-4">
              Clientes con renovación en {MONTHS[parseInt(selectedMonth)].label} {selectedYear}
            </h3>
            {clientsForMonth.length === 0 ? (
              <p className="text-slate-500 text-sm py-4 text-center">No hay clientes para este mes.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Teléfono</TableHead>
                    <TableHead>Convenio</TableHead>
                    <TableHead>Financiera</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Fecha inicio</TableHead>
                    <TableHead>Mes 24</TableHead>
                    <TableHead>Asesor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clientsForMonth.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    const month24 = credit.start_date ? (() => {
                      const d = new Date(credit.start_date);
                      d.setMonth(d.getMonth() + 24);
                      return d.toLocaleDateString('es-MX', { month: 'short', year: 'numeric' });
                    })() : '-';
                    return (
                      <TableRow key={credit.id}>
                        <TableCell>
                          <Link to={createPageUrl('ClientDetail') + `?id=${credit.client_id}`} className="text-emerald-700 hover:underline font-medium">
                            {client?.full_name || 'Sin nombre'}
                          </Link>
                        </TableCell>
                        <TableCell>{client?.phone || '-'}</TableCell>
                        <TableCell>{client?.convenio || credit.convenio || '-'}</TableCell>
                        <TableCell>{credit.financiera || '-'}</TableCell>
                        <TableCell>{formatCurrency(credit.amount)}</TableCell>
                        <TableCell>{credit.start_date ? new Date(credit.start_date).toLocaleDateString('es-MX') : '-'}</TableCell>
                        <TableCell>{month24}</TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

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