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
  BarChart3,
  PieChart,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { 
  BarChart, 
  Bar, 
  PieChart as RechartsPie,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend 
} from 'recharts';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#84cc16'];

export default function Reportes() {
  const [filters, setFilters] = useState({
    advisor: 'all',
    dateFrom: '',
    dateTo: '',
    product: 'all',
    modality: 'all',
    convenio: 'all',
    salesChannel: 'all',
    status: 'Autorizado'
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

  // Get unique convenios
  const convenios = useMemo(() => {
    const uniqueConvenios = [...new Set(clients.map(c => c.convenio).filter(Boolean))];
    return uniqueConvenios.sort();
  }, [clients]);

  // Filter credits
  const filteredCredits = useMemo(() => {
    return credits.filter(credit => {
      if (filters.status !== 'all' && credit.status !== filters.status) return false;

      if (filters.advisor !== 'all' && credit.advisor_id !== filters.advisor) return false;
      if (filters.product !== 'all' && credit.product_type !== filters.product) return false;
      if (filters.modality !== 'all' && credit.modality !== filters.modality) return false;
      if (filters.salesChannel !== 'all' && credit.sales_channel !== filters.salesChannel) return false;
      
      if (filters.convenio !== 'all') {
        const client = clients.find(c => c.id === credit.client_id);
        if (!client || client.convenio !== filters.convenio) return false;
      }
      
      if (filters.dateFrom) {
        const creditDate = new Date(credit.authorized_date || credit.created_date);
        const fromDate = new Date(filters.dateFrom);
        if (creditDate < fromDate) return false;
      }
      
      if (filters.dateTo) {
        const creditDate = new Date(credit.authorized_date || credit.created_date);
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
    
    const allInPeriod = credits.filter(credit => {
      if (filters.dateFrom) {
        const creditDate = new Date(credit.authorized_date || credit.created_date);
        const fromDate = new Date(filters.dateFrom);
        if (creditDate < fromDate) return false;
      }
      if (filters.dateTo) {
        const creditDate = new Date(credit.authorized_date || credit.created_date);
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

  // Sales by Advisor
  const salesByAdvisor = useMemo(() => {
    const salesMap = {};
    filteredCredits.forEach(c => {
      if (c.advisor_id) {
        const advisor = advisors.find(a => a.id === c.advisor_id);
        const name = advisor?.name || 'Sin asesor';
        salesMap[name] = (salesMap[name] || 0) + (c.amount || 0);
      }
    });
    return Object.entries(salesMap)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);
  }, [filteredCredits, advisors]);

  // Sales by Product
  const salesByProduct = useMemo(() => {
    const salesMap = {};
    filteredCredits.forEach(c => {
      const product = c.product_type || 'Sin tipo';
      salesMap[product] = (salesMap[product] || 0) + (c.amount || 0);
    });
    return Object.entries(salesMap).map(([name, value]) => ({ name, value }));
  }, [filteredCredits]);

  // Sales by Financiera
  const salesByFinanciera = useMemo(() => {
    const salesMap = {};
    filteredCredits.forEach(c => {
      const fin = c.financiera || 'Sin financiera';
      salesMap[fin] = (salesMap[fin] || 0) + (c.amount || 0);
    });
    return Object.entries(salesMap)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8);
  }, [filteredCredits]);

  // Sales by Channel
  const salesByChannel = useMemo(() => {
    const salesMap = {};
    filteredCredits.forEach(c => {
      const channel = c.sales_channel || 'Sin canal';
      salesMap[channel] = (salesMap[channel] || 0) + (c.amount || 0);
    });
    return Object.entries(salesMap).map(([name, value]) => ({ name, value }));
  }, [filteredCredits]);

  const clearFilters = () => {
    setFilters({
      advisor: 'all',
      dateFrom: '',
      dateTo: '',
      product: 'all',
      modality: 'all',
      convenio: 'all',
      salesChannel: 'all',
      status: 'Autorizado'
    });
  };

  const prepareExportData = () => {
    const headers = ['Fecha', 'Cliente', 'Teléfono', 'Convenio', 'Producto', 'Modalidad', 'Canal', 'Monto', 'Plazo', 'Asesor', 'Financiera', 'Estado'];
    
    const rows = filteredCredits.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      return [
        formatDate(credit.authorized_date || credit.created_date),
        client?.full_name || '',
        client?.phone || '',
        client?.convenio || '',
        credit.product_type || '',
        credit.modality || '',
        credit.sales_channel || '',
        credit.amount || 0,
        credit.term_months || '',
        advisor?.name || '',
        credit.financiera || '',
        credit.status || ''
      ];
    });

    return { headers, rows };
  };

  const isLoading = loadingCredits;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reportes</h1>
          <p className="text-slate-500 dark:text-slate-400">Análisis y reportes de ventas</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => {
              const { headers, rows } = prepareExportData();
              exportToExcel(rows, headers, 'reporte_ventas');
            }}>
              Excel (.xlsx)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => {
              const { headers, rows } = prepareExportData();
              exportToPDF(rows, headers, 'reporte_ventas', 'Reporte de Ventas');
            }}>
              PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => {
              const { headers, rows } = prepareExportData();
              exportToCSV(rows, headers, 'reporte_ventas');
            }}>
              CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 dark:text-white">
            <Filter className="h-4 w-4" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

            <div>
              <Label className="text-xs">Canal de Venta</Label>
              <Select value={filters.salesChannel} onValueChange={(v) => setFilters({...filters, salesChannel: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Casa">Casa</SelectItem>
                  <SelectItem value="Asesores">Asesores</SelectItem>
                  <SelectItem value="Fuerza de Venta">Fuerza de Venta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Estado del crédito</Label>
              <Select value={filters.status} onValueChange={(v) => setFilters({...filters, status: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Autorizado">Autorizado</SelectItem>
                  <SelectItem value="Enviado">Enviado</SelectItem>
                  <SelectItem value="En Proceso">En Proceso</SelectItem>
                  <SelectItem value="En espera de saldos">En espera de saldos</SelectItem>
                  <SelectItem value="Iniciado">Iniciado</SelectItem>
                  <SelectItem value="Cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>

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
                <p className="text-xs text-slate-500 dark:text-slate-400">Ticket Promedio</p>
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

      {/* Charts Tabs */}
      <Tabs defaultValue="advisors" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="advisors">Por Asesor</TabsTrigger>
          <TabsTrigger value="products">Por Producto</TabsTrigger>
          <TabsTrigger value="financieras">Por Financiera</TabsTrigger>
          <TabsTrigger value="channels">Por Canal</TabsTrigger>
        </TabsList>

        <TabsContent value="advisors">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 dark:text-white">
                <Users className="h-4 w-4" />
                Ventas por Asesor
              </CardTitle>
            </CardHeader>
            <CardContent>
              {salesByAdvisor.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay datos</p>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={salesByAdvisor}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" fontSize={11} angle={-45} textAnchor="end" height={80} />
                    <YAxis fontSize={11} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 dark:text-white">
                <PieChart className="h-4 w-4" />
                Distribución por Producto
              </CardTitle>
            </CardHeader>
            <CardContent>
              {salesByProduct.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay datos</p>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <RechartsPie>
                    <Pie
                      data={salesByProduct}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={130}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {salesByProduct.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Legend />
                  </RechartsPie>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financieras">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 dark:text-white">
                <BarChart3 className="h-4 w-4" />
                Ventas por Financiera
              </CardTitle>
            </CardHeader>
            <CardContent>
              {salesByFinanciera.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay datos</p>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={salesByFinanciera} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" fontSize={11} tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} />
                    <YAxis dataKey="name" type="category" fontSize={11} width={100} />
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Bar dataKey="amount" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="channels">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 dark:text-white">
                <TrendingUp className="h-4 w-4" />
                Distribución por Canal de Venta
              </CardTitle>
            </CardHeader>
            <CardContent>
              {salesByChannel.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay datos</p>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <RechartsPie>
                    <Pie
                      data={salesByChannel}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                      outerRadius={130}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {salesByChannel.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatCurrency(v)} />
                    <Legend />
                  </RechartsPie>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Results Table */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 dark:text-white">
            <FileText className="h-4 w-4" />
            Detalle de Ventas ({filteredCredits.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : filteredCredits.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 text-center py-8">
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
                    <TableHead>Canal</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead>Financiera</TableHead>
                    <TableHead>Estado</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.slice(0, 50).map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm">{formatDate(credit.authorized_date || credit.created_date)}</TableCell>
                        <TableCell className="font-medium">{client?.full_name || '-'}</TableCell>
                        <TableCell className="text-sm">{client?.convenio || '-'}</TableCell>
                        <TableCell>{credit.product_type || '-'}</TableCell>
                        <TableCell>{credit.modality || '-'}</TableCell>
                        <TableCell>
                          {credit.sales_channel && (
                            <Badge variant="outline" className="text-xs">
                              {credit.sales_channel}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{formatCurrency(credit.amount)}</TableCell>
                        <TableCell>{credit.term_months ? `${credit.term_months}m` : '-'}</TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                        <TableCell>{credit.financiera || '-'}</TableCell>
                        <TableCell>
                          <Badge className={
                            credit.status === 'Autorizado' ? 'bg-emerald-100 text-emerald-800' :
                            credit.status === 'Cancelado' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }>{credit.status}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {filteredCredits.length > 50 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
                  Mostrando 50 de {filteredCredits.length} créditos
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}