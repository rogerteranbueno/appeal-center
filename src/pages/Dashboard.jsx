import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { 
  Users, 
  CreditCard, 
  Cake,
  Search,
  ArrowRight,
  TrendingUp,
  Clock,
  ClipboardList,
  DollarSign,
  Trophy,
  TrendingDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { calculateOpportunityStatus, formatCurrency, getBirthdaysThisMonth } from '@/components/utils/creditUtils';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth().toString());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('-created_date')
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date')
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  // Calculate stats
  const activeCredits = credits.filter(c => c.status === 'Autorizado');
  const creditsInProcess = credits.filter(c => c.status === 'En Proceso' || c.status === 'En espera de saldos');
  const birthdaysThisMonth = getBirthdaysThisMonth(clients);

  // Sales data
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const salesThisMonth = useMemo(() => {
    return credits.filter(c => {
      if (c.status !== 'Autorizado' || !c.created_date) return false;
      const date = new Date(c.created_date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
  }, [credits, currentMonth, currentYear]);

  const salesLastMonth = useMemo(() => {
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const year = currentMonth === 0 ? currentYear - 1 : currentYear;
    return credits.filter(c => {
      if (c.status !== 'Autorizado' || !c.created_date) return false;
      const date = new Date(c.created_date);
      return date.getMonth() === lastMonth && date.getFullYear() === year;
    });
  }, [credits, currentMonth, currentYear]);

  const totalSalesThisMonth = salesThisMonth.reduce((sum, c) => sum + (c.amount || 0), 0);
  const totalSalesLastMonth = salesLastMonth.reduce((sum, c) => sum + (c.amount || 0), 0);
  const salesChange = totalSalesLastMonth > 0 
    ? ((totalSalesThisMonth - totalSalesLastMonth) / totalSalesLastMonth * 100).toFixed(0)
    : 0;

  // Monthly chart data
  const chartData = useMemo(() => {
    const monthLabels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return monthLabels.map((label, index) => {
      const monthCredits = credits.filter(c => {
        if (c.status !== 'Autorizado' || !c.created_date) return false;
        const date = new Date(c.created_date);
        return date.getMonth() === index && date.getFullYear() === currentYear;
      });
      const total = monthCredits.reduce((sum, c) => sum + (c.amount || 0), 0);
      return { name: label, ventas: total / 1000 };
    });
  }, [credits, currentYear]);

  // Top advisors
  const topAdvisors = useMemo(() => {
    const month = parseInt(selectedMonth);
    const year = parseInt(selectedYear);
    
    const advisorSales = advisors.map(advisor => {
      const advisorCredits = credits.filter(c => {
        if (c.advisor_id !== advisor.id || c.status !== 'Autorizado' || !c.created_date) return false;
        const date = new Date(c.created_date);
        return date.getMonth() === month && date.getFullYear() === year;
      });
      const total = advisorCredits.reduce((sum, c) => sum + (c.amount || 0), 0);
      return { ...advisor, sales: total, count: advisorCredits.length };
    });

    return advisorSales
      .filter(a => a.sales > 0)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10);
  }, [advisors, credits, selectedMonth, selectedYear]);

  // Search functionality
  useEffect(() => {
    if (searchQuery.length >= 2) {
      const query = searchQuery.toLowerCase();
      const results = clients.filter(c => 
        c.full_name?.toLowerCase().includes(query) ||
        c.phone?.includes(query) ||
        c.rfc?.toLowerCase().includes(query) ||
        c.curp?.toLowerCase().includes(query)
      ).slice(0, 5);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, clients]);

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Panel</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Resumen operativo del día</p>
      </div>

      {/* Global Search */}
      <Card className="border-0 shadow-md dark:bg-slate-800">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              placeholder="Buscar cliente por nombre, teléfono, RFC o CURP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
            />
          </div>
          
          {searchResults.length > 0 && (
            <div className="mt-3 border-t dark:border-slate-700 pt-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Resultados de búsqueda</p>
              <div className="space-y-2">
                {searchResults.map(client => (
                  <Link
                    key={client.id}
                    to={createPageUrl(`ClientDetail?id=${client.id}`)}
                    className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{client.full_name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{client.phone}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Clients and Mesa de Control */}
      <Tabs defaultValue="clients" className="space-y-4">
        <TabsList className="transition-all duration-200">
          <TabsTrigger value="clients" className="gap-2">
            <Users className="h-4 w-4" />
            Clientes
          </TabsTrigger>
          <TabsTrigger value="mesa" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Mesa de Control
          </TabsTrigger>
        </TabsList>

        <TabsContent value="clients">
          {/* Client Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-slate-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{clients.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Clientes activos</p>
              </CardContent>
            </Card>
            <Link to={createPageUrl('Opportunities')}>
              <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-red-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200 cursor-pointer">
                <CardContent className="p-4">
                  <p className="text-xs text-red-500 uppercase font-semibold">Prospectos</p>
                  <p className="text-3xl font-bold text-red-500">
                    {activeCredits.filter(c => {
                      const opp = calculateOpportunityStatus(c);
                      return opp?.status === '+24 meses pagando';
                    }).length}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">+24 meses pagando</p>
                </CardContent>
              </Card>
            </Link>
            <Link to={createPageUrl('Opportunities')}>
              <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-blue-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200 cursor-pointer">
                <CardContent className="p-4">
                  <p className="text-xs text-blue-500 uppercase font-semibold">Interesados</p>
                  <p className="text-3xl font-bold text-blue-500">
                    {activeCredits.filter(c => {
                      const opp = calculateOpportunityStatus(c);
                      return opp?.status === '+6 meses pagando';
                    }).length}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">+6 meses pagando</p>
                </CardContent>
              </Card>
            </Link>
            <Link to={createPageUrl('Opportunities')}>
              <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-amber-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200 cursor-pointer">
                <CardContent className="p-4">
                  <p className="text-xs text-amber-500 uppercase font-semibold">Pronto a liquidar</p>
                  <p className="text-3xl font-bold text-amber-500">
                    {activeCredits.filter(c => {
                      const opp = calculateOpportunityStatus(c);
                      return opp?.status === 'Pronto a liquidar';
                    }).length}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">≤12 meses restantes</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </TabsContent>

        <TabsContent value="mesa">
          {/* Mesa de Control Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-emerald-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <CardContent className="p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total</p>
                <p className="text-3xl font-bold text-emerald-600">{creditsInProcess.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Solicitudes del mes</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-blue-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <CardContent className="p-4">
                <p className="text-xs text-blue-500 uppercase font-semibold">Abiertas</p>
                <p className="text-3xl font-bold text-blue-500">
                  {creditsInProcess.length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">En proceso</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-emerald-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <CardContent className="p-4">
                <p className="text-xs text-emerald-500 uppercase font-semibold">Cerradas</p>
                <p className="text-3xl font-bold text-emerald-500">
                  {salesThisMonth.length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Completadas</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-red-400 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
              <CardContent className="p-4">
                <p className="text-xs text-red-500 uppercase font-semibold">Canceladas</p>
                <p className="text-3xl font-bold text-red-500">
                  {credits.filter(c => c.status === 'Cancelado').length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">No procesadas</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Sales Chart */}
      <Card className="border-0 shadow-md dark:bg-slate-800 hover:shadow-lg transition-all duration-200">
        <CardHeader>
          <CardTitle className="text-base dark:text-white">Análisis de Ventas Mensual</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => `$${v}K`} />
                <Tooltip formatter={(v) => [`$${v.toFixed(0)}K`, 'Ventas']} />
                <Line 
                  type="monotone" 
                  dataKey="ventas" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                  name="Este Año"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Sales Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-emerald-500 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <CardContent className="p-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Ventas Este Mes</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">
              {formatCurrency(totalSalesThisMonth)}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{salesThisMonth.length} transacciones</p>
            {totalSalesLastMonth > 0 && (
              <div className={`flex items-center gap-1 mt-2 text-sm ${parseInt(salesChange) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {parseInt(salesChange) >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                {salesChange}%
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-blue-500 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <CardContent className="p-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Ventas Mes Anterior</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {formatCurrency(totalSalesLastMonth)}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{salesLastMonth.length} transacciones</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md dark:bg-slate-800 border-l-4 border-l-purple-500 hover:-translate-y-1 hover:shadow-lg transition-all duration-200">
          <CardContent className="p-6">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Promedio del Año</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {formatCurrency(
                credits.filter(c => {
                  if (c.status !== 'Autorizado' || !c.created_date) return false;
                  return new Date(c.created_date).getFullYear() === currentYear;
                }).reduce((sum, c) => sum + (c.amount || 0), 0) / 12
              )}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {credits.filter(c => {
                if (c.status !== 'Autorizado' || !c.created_date) return false;
                return new Date(c.created_date).getFullYear() === currentYear;
              }).length} transacciones
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Advisors */}
      <Card className="border-0 shadow-md dark:bg-slate-800 hover:shadow-lg transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2 dark:text-white">
            <Trophy className="h-5 w-5 text-amber-500" />
            Top 10 Asesores del Mes
          </CardTitle>
          <div className="flex gap-2">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((month, i) => (
                  <SelectItem key={i} value={i.toString()}>{month}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[2024, 2025, 2026].map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {topAdvisors.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay datos para mostrar</p>
          ) : (
            <div className="space-y-3">
              {topAdvisors.map((advisor, index) => (
                <div 
                  key={advisor.id}
                  className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg hover:-translate-y-0.5 hover:shadow-sm transition-all duration-150"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-amber-400 text-white' :
                      index === 1 ? 'bg-slate-300 text-slate-700' :
                      index === 2 ? 'bg-amber-700 text-white' :
                      'bg-slate-200 text-slate-600'
                    }`}>
                      {index + 1}
                    </span>
                    <span className="font-medium dark:text-white">{advisor.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">{formatCurrency(advisor.sales)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{advisor.count} trans.</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* +24 Meses Pagando List */}
        <Card className="border-0 shadow-md dark:bg-slate-800 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
              <TrendingUp className="h-5 w-5 text-amber-500" />
              +24 Meses Pagando
            </CardTitle>
            <Link to={createPageUrl('Opportunities')}>
              <Button variant="ghost" size="sm" className="text-emerald-700">
                Ver todos <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (() => {
              const credits24 = activeCredits.filter(c => {
                const opp = calculateOpportunityStatus(c);
                return opp?.status === '+24 meses pagando';
              });
              return credits24.length === 0 ? (
                <p className="text-slate-500 text-sm py-4 text-center">No hay clientes con +24 meses pagando</p>
              ) : (
                <div className="space-y-3">
                  {credits24.slice(0, 5).map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    return (
                      <Link
                        key={credit.id}
                        to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}
                        className="flex items-center justify-between p-3 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{client?.full_name || 'Cliente'}</p>
                          <p className="text-sm text-slate-500">{credit.product_type || 'Crédito'} • {formatCurrency(credit.amount)}</p>
                        </div>
                        <Badge className="bg-amber-100 text-amber-800">
                          +24 meses
                        </Badge>
                      </Link>
                    );
                  })}
                </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* Birthdays */}
        <Card className="border-0 shadow-md dark:bg-slate-800 hover:shadow-lg transition-all duration-200">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
              <Cake className="h-5 w-5 text-pink-500" />
              Cumpleaños del Mes
            </CardTitle>
            <Link to={createPageUrl('Birthdays')}>
              <Button variant="ghost" size="sm" className="text-emerald-700">
                Ver todos <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loadingClients ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : birthdaysThisMonth.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-sm py-4 text-center">No hay cumpleaños este mes</p>
            ) : (
              <div className="space-y-3">
                {birthdaysThisMonth.slice(0, 5).map(client => (
                  <Link
                    key={client.id}
                    to={createPageUrl(`ClientDetail?id=${client.id}`)}
                    className="flex items-center justify-between p-3 bg-pink-50 dark:bg-pink-900/20 rounded-lg hover:bg-pink-100 dark:hover:bg-pink-900/30 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{client.full_name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{client.phone}</p>
                    </div>
                    <Badge className="bg-pink-100 text-pink-800 dark:bg-pink-800 dark:text-pink-100">
                      {new Date(client.birth_date).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}