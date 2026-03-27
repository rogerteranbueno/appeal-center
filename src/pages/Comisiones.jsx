import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, Download, Eye, CheckCircle, Trash2, Archive, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import { usePermissions } from '@/components/permissions/usePermissions';
import ExportComisionesDialog from '@/components/comisiones/ExportComisionesDialog';
import { useAuditLog } from '@/components/audit/useAuditLog';

const MONTHS = [
  { value: '0', label: 'Enero' }, { value: '1', label: 'Febrero' }, { value: '2', label: 'Marzo' },
  { value: '3', label: 'Abril' }, { value: '4', label: 'Mayo' }, { value: '5', label: 'Junio' },
  { value: '6', label: 'Julio' }, { value: '7', label: 'Agosto' }, { value: '8', label: 'Septiembre' },
  { value: '9', label: 'Octubre' }, { value: '10', label: 'Noviembre' }, { value: '11', label: 'Diciembre' },
];

export default function Comisiones() {
  const queryClient = useQueryClient();
  const [confirmPaid, setConfirmPaid] = useState(null);
  const [deleteCredit, setDeleteCredit] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);

  // Filtros
  const [filterMonth, setFilterMonth] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterAdvisor, setFilterAdvisor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('Pendiente');
  const [filterFinanciera, setFilterFinanciera] = useState('all');
  const [filterProductType, setFilterProductType] = useState('all');
  const [filterSearch, setFilterSearch] = useState('');

  const { can, isAdmin, isAsesor, currentUser } = usePermissions();
  const { logAction } = useAuditLog();
  const canDownloadReports = () => can('reports', 'download');

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-authorized_date')
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  const updateCreditMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Credit.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const deleteCreditMutation = useMutation({
    mutationFn: (id) => base44.entities.Credit.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const handleMarkAsPaid = (credit) => setConfirmPaid(credit);

  const executeMarkAsPaid = async () => {
    if (confirmPaid) {
      const client = clients.find(c => c.id === confirmPaid.client_id);
      await updateCreditMutation.mutateAsync({ id: confirmPaid.id, data: { commission_status: 'Pagada' } });
      await logAction('Comision', confirmPaid.id, 'paid',
        `Marcó comisión como pagada${client ? ` · ${client.full_name}` : ''}`,
        { monto: confirmPaid.commission_amount, cliente: client?.full_name }
      );
      setConfirmPaid(null);
    }
  };

  const handleDeleteCredit = async () => {
    if (deleteCredit) {
      await deleteCreditMutation.mutateAsync(deleteCredit.id);
      setDeleteCredit(null);
    }
  };

  // Solo créditos Autorizado o Activo
  const ESTADOS_COMISIONABLES = ['Autorizado', 'Activo'];

  const authorizedCredits = useMemo(() => {
    let list = credits.filter(c => ESTADOS_COMISIONABLES.includes(c.status));
    if (isAsesor && currentUser) {
      const advisorRecord = advisors.find(a => a.email === currentUser.email || a.name === currentUser.full_name);
      if (!advisorRecord) return [];
      list = list.filter(c => c.advisor_id === advisorRecord.id);
    }
    return list;
  }, [credits, isAsesor, currentUser, advisors]);

  // Aplicar filtros
  const filteredCredits = useMemo(() => {
    return authorizedCredits.filter(credit => {
      const dateStr = credit.authorized_date || credit.created_date;
      if (dateStr) {
        const d = new Date(dateStr);
        if (filterMonth !== 'all' && d.getMonth() !== Number(filterMonth)) return false;
        if (filterYear !== 'all' && d.getFullYear() !== Number(filterYear)) return false;
        if (filterDateFrom && d < new Date(filterDateFrom)) return false;
        if (filterDateTo && d > new Date(filterDateTo + 'T23:59:59')) return false;
      }
      if (filterAdvisor !== 'all' && credit.advisor_id !== filterAdvisor) return false;
      if (filterStatus !== 'all' && (credit.commission_status || 'Pendiente') !== filterStatus) return false;
      if (filterFinanciera !== 'all' && (credit.financiera || '') !== filterFinanciera) return false;
      if (filterProductType !== 'all' && (credit.product_type || '') !== filterProductType) return false;
      if (filterSearch.trim()) {
        const q = filterSearch.trim().toLowerCase();
        const client = clients.find(c => c.id === credit.client_id);
        const advisor = advisors.find(a => a.id === credit.advisor_id);
        const matchClient = client?.full_name?.toLowerCase().includes(q);
        const matchAdvisor = advisor?.name?.toLowerCase().includes(q);
        const matchFinanciera = (credit.financiera || '').toLowerCase().includes(q);
        if (!matchClient && !matchAdvisor && !matchFinanciera) return false;
      }
      return true;
    });
  }, [authorizedCredits, filterMonth, filterYear, filterDateFrom, filterDateTo, filterAdvisor, filterStatus, filterFinanciera, filterProductType, filterSearch, clients, advisors]);

  // Totales (solo comisión bruta, sin cálculos de deducciones automáticas)
  const totals = useMemo(() => {
    const totalBruto = filteredCredits.reduce((s, c) => s + (c.commission_amount || 0), 0);
    const pendientes = filteredCredits.filter(c => (c.commission_status || 'Pendiente') === 'Pendiente').length;
    const pagadas = filteredCredits.filter(c => c.commission_status === 'Pagada').length;
    return { totalBruto, pendientes, pagadas };
  }, [filteredCredits]);

  const financieras = Array.from(new Set(authorizedCredits.map(c => c.financiera).filter(Boolean))).sort();

  const years = Array.from(new Set(authorizedCredits.map(c => {
    const d = new Date(c.authorized_date || c.created_date);
    return d.getFullYear();
  }).filter(Boolean))).sort((a, b) => b - a);
  if (!years.includes(new Date().getFullYear())) years.unshift(new Date().getFullYear());

  const clearFilters = () => {
    setFilterMonth('all');
    setFilterYear('all');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterAdvisor('all');
    setFilterStatus('Pendiente');
    setFilterFinanciera('all');
    setFilterProductType('all');
    setFilterSearch('');
  };

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Comisiones</h1>
          <p className="text-slate-500 dark:text-slate-400">Control de pagos a asesores</p>
        </div>
        <div className="flex gap-2">
          {canDownloadReports() && (
            <Button variant="outline" onClick={() => setExportOpen(true)}>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Créditos filtrados</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{filteredCredits.length}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Comisión Bruta</p>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{formatCurrency(totals.totalBruto)}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Pendientes</p>
            <p className="text-xl font-bold text-amber-600">{totals.pendientes}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Pagadas</p>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{totals.pagadas}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters — mismo estilo que Mesa de Control */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Mes</Label>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {MONTHS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Año</Label>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Asesor</Label>
              <Select value={filterAdvisor} onValueChange={setFilterAdvisor}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los asesores</SelectItem>
                  {advisors.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Estado comisión</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Pendiente">Pendiente</SelectItem>
                  <SelectItem value="Pagada">Pagada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Financiera</Label>
              <Select value={filterFinanciera} onValueChange={setFilterFinanciera}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {financieras.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Tipo de crédito</Label>
              <Select value={filterProductType} onValueChange={setFilterProductType}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Nuevo">Nuevo</SelectItem>
                  <SelectItem value="Compra">Compra</SelectItem>
                  <SelectItem value="Renovación">Renovación</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Fecha desde</Label>
              <Input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="w-36" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Fecha hasta</Label>
              <Input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className="w-36" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Cliente, asesor o financiera..."
                  value={filterSearch}
                  onChange={e => setFilterSearch(e.target.value)}
                  className="pl-10 w-52"
                />
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <DollarSign className="h-5 w-5 text-amber-600" />
            Comisiones ({filteredCredits.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filterStatus === 'Pendiente' && authorizedCredits.filter(c => c.commission_status === 'Pagada').length > 0 && (
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500 bg-slate-50 dark:bg-slate-700/40 rounded-lg px-3 py-2">
              <Archive className="h-4 w-4" />
              <span>{authorizedCredits.filter(c => c.commission_status === 'Pagada').length} comisiones pagadas ocultas.</span>
              <button className="text-emerald-700 underline" onClick={() => setFilterStatus('all')}>Ver todas</button>
            </div>
          )}
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : filteredCredits.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No hay comisiones para los filtros seleccionados</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha Auth.</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Tipo Crédito</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>Convenio</TableHead>
                    <TableHead>Financiera</TableHead>
                    <TableHead>CAT / Tasa</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead className="text-center">Pant.</TableHead>
                    <TableHead className="text-center">CFDI</TableHead>
                    <TableHead className="text-center">Guía</TableHead>
                    <TableHead>Com. Bruta</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);

                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm whitespace-nowrap">
                          {formatDate(credit.authorized_date || credit.created_date)}
                        </TableCell>
                        <TableCell className="font-medium">
                          <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)} className="text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap">
                            {client?.full_name || 'Cliente'}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="whitespace-nowrap">{credit.product_type || '-'}</Badge>
                        </TableCell>
                        <TableCell className="font-medium whitespace-nowrap">
                          {credit.amount ? `$${Number(credit.amount).toLocaleString('es-MX')}` : '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {credit.term_months ? (
                            <span>
                              {credit.term_months} meses
                              {credit.payment_frequency ? ` · ${credit.payment_frequency}` : ''}
                            </span>
                          ) : '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          {client?.convenio || '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap font-medium">
                          {credit.financiera || '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {credit.cat
                            ? <span className="font-semibold text-blue-700 dark:text-blue-400">CAT {credit.cat}%</span>
                            : credit.tasa
                            ? <span>Tasa {credit.tasa}%</span>
                            : '-'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {advisor?.name || '-'}
                        </TableCell>
                        <TableCell className="text-center text-base">
                          {credit.pantallazo
                            ? <span className="text-emerald-600 font-bold">✓</span>
                            : <span className="text-slate-300">—</span>}
                        </TableCell>
                        <TableCell className="text-center text-base">
                          {credit.cfdi
                            ? <span className="text-emerald-600 font-bold">✓</span>
                            : <span className="text-slate-300">—</span>}
                        </TableCell>
                        <TableCell className="text-center text-base">
                          {credit.guia
                            ? <span className="text-emerald-600 font-bold">✓</span>
                            : <span className="text-slate-300">—</span>}
                        </TableCell>
                        <TableCell className="font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                          {credit.commission_amount
                            ? formatCurrency(credit.commission_amount)
                            : <span className="text-slate-400 text-xs font-normal">No registrada</span>}
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            (credit.commission_status || 'Pendiente') === 'Pagada'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }>
                            {credit.commission_status || 'Pendiente'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {(credit.commission_status || 'Pendiente') !== 'Pagada' && (
                              <Button variant="default" size="sm" className="bg-emerald-600 hover:bg-emerald-700 whitespace-nowrap" onClick={() => handleMarkAsPaid(credit)}>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Pagada
                              </Button>
                            )}
                            <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}>
                              <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                            </Link>
                            {isAdmin && (
                              <Button variant="ghost" size="icon" onClick={() => setDeleteCredit(credit)}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mark as Paid */}
      <AlertDialog open={!!confirmPaid} onOpenChange={() => setConfirmPaid(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Marcar comisión como pagada?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción registrará la comisión como pagada. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={executeMarkAsPaid} className="bg-emerald-600 hover:bg-emerald-700">Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ExportComisionesDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        credits={authorizedCredits}
        clients={clients}
        advisors={advisors}
        costPantallazo={0}
        costCFDI={0}
        costGuia={0}
      />

      {/* Delete */}
      <AlertDialog open={!!deleteCredit} onOpenChange={() => setDeleteCredit(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar crédito?</AlertDialogTitle>
            <AlertDialogDescription>Esta acción es permanente y no se puede deshacer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCredit} className="bg-red-600 hover:bg-red-700">Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}