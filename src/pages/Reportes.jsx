import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  FileText, 
  Download, 
  Filter, 
  TrendingUp,
  DollarSign,
  CreditCard,
  Percent,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import PDFReport from '@/components/reports/PDFReport';

export default function Reportes() {
  const [filters, setFilters] = useState({
    advisor: 'all',
    dateFrom: '',
    dateTo: '',
    product: 'all',
    modality: 'all',
    convenio: 'all'
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date')
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  // Get unique convenios from clients
  const convenios = useMemo(() => {
    const uniqueConvenios = [...new Set(clients.map(c => c.convenio).filter(Boolean))];
    return uniqueConvenios.sort();
  }, [clients]);

  // Filter credits
  const filteredCredits = useMemo(() => {
    return credits.filter(credit => {
      // Only authorized credits for sales report
      if (credit.status !== 'Autorizado') return false;

      if (filters.advisor !== 'all' && credit.advisor_id !== filters.advisor) return false;
      if (filters.product !== 'all' && credit.product_type !== filters.product) return false;
      if (filters.modality !== 'all' && credit.modality !== filters.modality) return false;
      
      // Filter by convenio
      if (filters.convenio !== 'all') {
        const client = clients.find(c => c.id === credit.client_id);
        if (!client || client.convenio !== filters.convenio) return false;
      }
      
      if (filters.dateFrom) {
        const creditDate = new Date(credit.created_date);
        const fromDate = new Date(filters.dateFrom);
        if (creditDate < fromDate) return false;
      }
      
      if (filters.dateTo) {
        const creditDate = new Date(credit.created_date);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59);
        if (creditDate > toDate) return false;
      }

      return true;
    });
  }, [credits, clients, filters]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalAmount = filteredCredits.reduce((sum, c) => sum + (c.amount || 0), 0);
    const totalCredits = filteredCredits.length;
    const avgAmount = totalCredits > 0 ? totalAmount / totalCredits : 0;
    
    // Conversion rate: authorized / all in same period
    const allInPeriod = credits.filter(credit => {
      if (filters.dateFrom) {
        const creditDate = new Date(credit.created_date);
        const fromDate = new Date(filters.dateFrom);
        if (creditDate < fromDate) return false;
      }
      if (filters.dateTo) {
        const creditDate = new Date(credit.created_date);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59);
        if (creditDate > toDate) return false;
      }
      return true;
    });
    
    const conversionRate = allInPeriod.length > 0 
      ? (filteredCredits.length / allInPeriod.length * 100).toFixed(1)
      : 0;

    return { totalAmount, totalCredits, avgAmount, conversionRate };
  }, [filteredCredits, credits, filters]);

  const clearFilters = () => {
    setFilters({
      advisor: 'all',
      dateFrom: '',
      dateTo: '',
      product: 'all',
      modality: 'all',
      convenio: 'all'
    });
  };

  const exportToCSV = () => {
    const headers = ['Fecha', 'Cliente', 'Teléfono', 'Convenio', 'Producto', 'Modalidad', 'Monto', 'Plazo', 'Asesor', 'Financiera'];
    
    const rows = filteredCredits.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      return [
        formatDate(credit.created_date),
        client?.full_name || '',
        client?.phone || '',
        client?.convenio || '',
        credit.product_type || '',
        credit.modality || '',
        credit.amount || 0,
        credit.term_months || '',
        advisor?.name || '',
        credit.financiera || ''
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_ventas_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const isLoading = loadingCredits;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reportes</h1>
          <p className="text-slate-500 dark:text-slate-400">Genera reportes personalizados de ventas</p>
        </div>
        <div className="flex gap-2">
          <PDFReport 
            credits={filteredCredits} 
            clients={clients} 
            advisors={advisors}
            filters={filters}
          />
          <Button onClick={exportToCSV} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label className="text-xs">Asesor</Label>
              <Select value={filters.advisor} onValueChange={(v) => setFilters({...filters, advisor: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {advisors.map(a => (
                    <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Fecha Desde</Label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Fecha Hasta</Label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Producto</Label>
              <Select value={filters.product} onValueChange={(v) => setFilters({...filters, product: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Nuevo">Nuevo</SelectItem>
                  <SelectItem value="Compra">Compra</SelectItem>
                  <SelectItem value="Renovación">Renovación</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Modalidad</Label>
              <Select value={filters.modality} onValueChange={(v) => setFilters({...filters, modality: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="Nómina">Nómina</SelectItem>
                  <SelectItem value="Domiciliado">Domiciliado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
            <div>
              <Label className="text-xs">Convenio / Dependencia</Label>
              <Select value={filters.convenio} onValueChange={(v) => setFilters({...filters, convenio: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los convenios</SelectItem>
                  {convenios.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
            Limpiar filtros
          </Button>
        </CardContent>
      </Card>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Monto Total</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(metrics.totalAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <CreditCard className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">No. Créditos</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {metrics.totalCredits}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Monto Promedio</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(metrics.avgAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Percent className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tasa Conversión</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {metrics.conversionRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Table */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Detalle de Ventas ({filteredCredits.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : filteredCredits.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay datos para los filtros seleccionados
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Convenio</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>Asesor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm">{formatDate(credit.created_date)}</TableCell>
                        <TableCell className="font-medium">{client?.full_name || '-'}</TableCell>
                        <TableCell className="text-sm">{client?.convenio || '-'}</TableCell>
                        <TableCell>{credit.product_type || '-'}</TableCell>
                        <TableCell>{credit.modality || '-'}</TableCell>
                        <TableCell className="font-medium">{formatCurrency(credit.amount)}</TableCell>
                        <TableCell>{credit.term_months ? `${credit.term_months} meses` : '-'}</TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}