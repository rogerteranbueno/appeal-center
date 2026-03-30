import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { usePermissions } from '@/components/permissions/usePermissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Search, Calendar, Users, DollarSign, X } from 'lucide-react';
import { formatCurrency } from '@/components/utils/creditUtils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function SabanaPagos() {
  const now = new Date();
  const { isAsesor, currentUser } = usePermissions();

  // Filtros de fecha y búsqueda
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterSearch, setFilterSearch] = useState('');

  const clearFilters = () => {
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterSearch('');
  };

  const hasFilters = filterDateFrom || filterDateTo || filterSearch;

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

  // Si es Asesor, encontrar su ID de asesor para filtrar solo sus créditos
  const myAdvisorId = useMemo(() => {
    if (!isAsesor || !currentUser) return null;
    const found = advisors.find(a => a.email === currentUser.email || a.name === currentUser.full_name);
    return found?.id ?? null;
  }, [isAsesor, currentUser, advisors]);

  // Todos los créditos autorizados que alcanzan mes 24 (filtrados por asesor si aplica)
  const allRenewals = useMemo(() => {
    return credits
      .filter(credit => {
        if (!credit.start_date || credit.status !== 'Autorizado') return false;
        if (isAsesor && myAdvisorId && credit.advisor_id !== myAdvisorId) return false;
        return true;
      })
      .map(credit => {
        const startDate = new Date(credit.start_date);
        const month24Date = new Date(startDate);
        month24Date.setMonth(month24Date.getMonth() + 24);
        return { ...credit, month24Date };
      });
  }, [credits, isAsesor, myAdvisorId]);

  // Aplicar filtros
  const filteredRenewals = useMemo(() => {
    return allRenewals.filter(item => {
      const { month24Date, client_id } = item;

      // Filtro fecha desde
      if (filterDateFrom) {
        const from = new Date(filterDateFrom);
        if (month24Date < from) return false;
      }

      // Filtro fecha hasta
      if (filterDateTo) {
        const to = new Date(filterDateTo + 'T23:59:59');
        if (month24Date > to) return false;
      }

      // Filtro búsqueda (cliente, asesor, financiera)
      if (filterSearch.trim()) {
        const q = filterSearch.trim().toLowerCase();
        const client = clients.find(c => c.id === client_id);
        const advisor = advisors.find(a => a.id === item.advisor_id);
        const matchClient = client?.full_name?.toLowerCase().includes(q);
        const matchAdvisor = advisor?.name?.toLowerCase().includes(q);
        const matchFinanciera = (item.financiera || '').toLowerCase().includes(q);
        if (!matchClient && !matchAdvisor && !matchFinanciera) return false;
      }

      return true;
    });
  }, [allRenewals, filterDateFrom, filterDateTo, filterSearch, clients, advisors]);

  // Si no hay filtros activos, mostrar el mes actual por defecto
  const displayRenewals = hasFilters ? filteredRenewals : allRenewals.filter(item => {
    return item.month24Date.getMonth() === now.getMonth() &&
           item.month24Date.getFullYear() === now.getFullYear();
  });

  const totalAmount = displayRenewals.reduce((sum, c) => sum + (c.amount || 0), 0);

  const periodLabel = hasFilters
    ? `${filteredRenewals.length} resultado(s) filtrados`
    : `${now.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })} (mes actual)`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Renovaciones</h1>
        <p className="text-slate-500 dark:text-slate-400">Clientes próximos a renovar a partir del mes 24</p>
        <p className="text-xs text-slate-400 mt-1">
          Nota: El mes se calcula a partir de la fecha de primer descuento.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <Calendar className="h-8 w-8 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Período</p>
              <p className="font-semibold text-slate-800 dark:text-white capitalize text-sm">{periodLabel}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Clientes (mes 24)</p>
              <p className="text-3xl font-bold text-emerald-600">{displayRenewals.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4 flex items-center gap-3">
            <DollarSign className="h-8 w-8 text-amber-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Monto Total</p>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalAmount)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Fecha desde (mes 24)</Label>
              <Input
                type="date"
                value={filterDateFrom}
                onChange={e => setFilterDateFrom(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Fecha hasta (mes 24)</Label>
              <Input
                type="date"
                value={filterDateTo}
                onChange={e => setFilterDateTo(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Cliente, asesor o financiera..."
                  value={filterSearch}
                  onChange={e => setFilterSearch(e.target.value)}
                  className="pl-10 w-56"
                />
              </div>
            </div>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
                <X className="h-4 w-4" />
                Limpiar filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg dark:text-white">
            Clientes con renovación
            {!hasFilters && ` · ${now.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}`}
            {hasFilters && ` · ${filteredRenewals.length} resultado(s)`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingCredits ? (
            <p className="text-slate-500 text-center py-8">Cargando...</p>
          ) : displayRenewals.length === 0 ? (
            <p className="text-slate-500 text-sm py-8 text-center">
              {hasFilters ? 'No hay clientes para los filtros seleccionados.' : 'No hay clientes para este mes.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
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
                  {displayRenewals.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    const month24Label = credit.month24Date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
                    return (
                      <TableRow key={credit.id}>
                        <TableCell>
                          <Link
                            to={createPageUrl('ClientDetail') + `?id=${credit.client_id}`}
                            className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                          >
                            {client?.full_name || 'Sin nombre'}
                          </Link>
                        </TableCell>
                        <TableCell>{client?.phone || '-'}</TableCell>
                        <TableCell>{client?.convenio || credit.convenio || '-'}</TableCell>
                        <TableCell>{credit.financiera || '-'}</TableCell>
                        <TableCell>{formatCurrency(credit.amount)}</TableCell>
                        <TableCell>{credit.start_date ? new Date(credit.start_date).toLocaleDateString('es-MX') : '-'}</TableCell>
                        <TableCell className="font-semibold text-emerald-700 dark:text-emerald-400">{month24Label}</TableCell>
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

      {/* Register Historical Credit */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="py-6 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">Registrar Crédito Histórico</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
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