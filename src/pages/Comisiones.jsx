import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, Download, Eye, CheckCircle, Trash2, Settings, Archive } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import CommissionRatesConfig from '@/components/comisiones/CommissionRatesConfig';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { usePermissions } from '@/components/permissions/usePermissions';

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
  const [configOpen, setConfigOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  // Fechas por defecto: inicio y fin del mes actual
  const [exportDateFrom, setExportDateFrom] = useState(() => {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`;
  });
  const [exportDateTo, setExportDateTo] = useState(() => {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  });
  const [filterMonth, setFilterMonth] = useState(String(new Date().getMonth()));
  const [filterYear, setFilterYear] = useState(String(new Date().getFullYear()));
  const [filterAdvisor, setFilterAdvisor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('Pendiente');
  // Costos de servicios configurables
  const [costPantallazo, setCostPantallazo] = useState(() => Number(localStorage.getItem('cost_pantallazo') || 0));
  const [costCFDI, setCostCFDI] = useState(() => Number(localStorage.getItem('cost_cfdi') || 0));
  const [costGuia, setCostGuia] = useState(() => Number(localStorage.getItem('cost_guia') || 0));

  const { can, isAdmin, isAsesor, currentUser } = usePermissions();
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
      await updateCreditMutation.mutateAsync({ id: confirmPaid.id, data: { commission_status: 'Pagada' } });
      setConfirmPaid(null);
    }
  };

  const handleDeleteCredit = async () => {
    if (deleteCredit) {
      await deleteCreditMutation.mutateAsync(deleteCredit.id);
      setDeleteCredit(null);
    }
  };

  const saveConfig = () => {
    localStorage.setItem('cost_pantallazo', costPantallazo);
    localStorage.setItem('cost_cfdi', costCFDI);
    localStorage.setItem('cost_guia', costGuia);
    setConfigOpen(false);
  };

  const calcNetCommission = (credit) => {
    const gross = credit.commission_amount || 0;
    const deductions =
      (credit.pantallazo ? costPantallazo : 0) +
      (credit.cfdi ? costCFDI : 0) +
      (credit.guia ? costGuia : 0);
    return gross - deductions;
  };

  const calcDeductions = (credit) => {
    return (credit.pantallazo ? costPantallazo : 0) +
           (credit.cfdi ? costCFDI : 0) +
           (credit.guia ? costGuia : 0);
  };

  // Filtrar créditos autorizados
  const authorizedCredits = useMemo(() => {
    let list = credits.filter(c => c.status === 'Autorizado');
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
      // Filtro mes/año por authorized_date
      if (filterMonth !== 'all' || filterYear !== 'all') {
        const dateStr = credit.authorized_date || credit.created_date;
        if (dateStr) {
          const d = new Date(dateStr);
          if (filterMonth !== 'all' && d.getMonth() !== Number(filterMonth)) return false;
          if (filterYear !== 'all' && d.getFullYear() !== Number(filterYear)) return false;
        }
      }
      // Filtro asesor
      if (filterAdvisor !== 'all' && credit.advisor_id !== filterAdvisor) return false;
      // Filtro estado comisión
      if (filterStatus !== 'all' && (credit.commission_status || 'Pendiente') !== filterStatus) return false;
      return true;
    });
  }, [authorizedCredits, filterMonth, filterYear, filterAdvisor, filterStatus]);

  // Totales
  const totals = useMemo(() => {
    const totalBruto = filteredCredits.reduce((s, c) => s + (c.commission_amount || 0), 0);
    const totalDeducciones = filteredCredits.reduce((s, c) => s + calcDeductions(c), 0);
    const totalNeto = filteredCredits.reduce((s, c) => s + calcNetCommission(c), 0);
    const pendientes = filteredCredits.filter(c => (c.commission_status || 'Pendiente') === 'Pendiente');
    const pagadas = filteredCredits.filter(c => c.commission_status === 'Pagada');
    return { totalBruto, totalDeducciones, totalNeto, pendientes: pendientes.length, pagadas: pagadas.length };
  }, [filteredCredits, costPantallazo, costCFDI, costGuia]);

  const years = Array.from(new Set(authorizedCredits.map(c => {
    const d = new Date(c.authorized_date || c.created_date);
    return d.getFullYear();
  }).filter(Boolean))).sort((a, b) => b - a);
  if (!years.includes(new Date().getFullYear())) years.unshift(new Date().getFullYear());

  const prepareExportData = (creditsToExport) => {
    const headers = ['Fecha Autorización', 'Cliente', 'Asesor', 'Financiera', 'Modalidad', 'Plazo', 'Monto Crédito', 'CAT', 'Guía', 'Pantallazo', 'CFDI', 'Comisión Bruta', 'Deducciones', 'Comisión Neta', 'Estado Comisión'];
    const rows = creditsToExport.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      return [
        credit.authorized_date ? formatDate(credit.authorized_date) : '',
        client?.full_name || '',
        advisor?.name || '',
        credit.financiera || '',
        credit.modality || '',
        credit.term_months ? `${credit.term_months}m` : '',
        credit.amount || 0,
        credit.cat ? `${credit.cat}%` : '',
        credit.guia ? 'Sí' : 'No',
        credit.pantallazo ? 'Sí' : 'No',
        credit.cfdi ? 'Sí' : 'No',
        credit.commission_amount || 0,
        calcDeductions(credit),
        calcNetCommission(credit),
        credit.commission_status || 'Pendiente'
      ];
    });
    return { headers, rows };
  };

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Comisiones</h1>
          <p className="text-slate-500 dark:text-slate-400">Control de pagos a asesores</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setConfigOpen(true)}>
            <Settings className="h-4 w-4 mr-2" />
            Costos de servicios
          </Button>
          {canDownloadReports() && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setExportOpen(true)}>Reporte por fechas...</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Créditos</p>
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
            <p className="text-xs text-slate-500 dark:text-slate-400">Deducciones</p>
            <p className="text-xl font-bold text-red-600">{formatCurrency(totals.totalDeducciones)}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Comisión Neta</p>
            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{formatCurrency(totals.totalNeto)}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Pendientes / Pagadas</p>
            <p className="text-xl font-bold text-slate-700 dark:text-white">{totals.pendientes} / {totals.pagadas}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Mes</Label>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {MONTHS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Año</Label>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Asesor</Label>
              <Select value={filterAdvisor} onValueChange={setFilterAdvisor}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los asesores</SelectItem>
                  {advisors.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Estado comisión</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Pendiente">Pendiente</SelectItem>
                  <SelectItem value="Pagada">Pagada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setFilterMonth(String(new Date().getMonth())); setFilterYear(String(new Date().getFullYear())); setFilterAdvisor('all'); setFilterStatus('all'); }}>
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
                    <TableHead>F. Autorización</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead>Financiera</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>CAT</TableHead>
                    <TableHead>Servicios</TableHead>
                    <TableHead>Com. Bruta</TableHead>
                    <TableHead>Deducciones</TableHead>
                    <TableHead>Com. Neta</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    const net = calcNetCommission(credit);
                    const deductions = calcDeductions(credit);
                    const services = [
                      credit.guia && 'Guía',
                      credit.pantallazo && 'Pantallazo',
                      credit.cfdi && 'CFDI',
                    ].filter(Boolean);

                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm text-slate-500">
                          {credit.authorized_date ? formatDate(credit.authorized_date) : formatDate(credit.created_date)}
                        </TableCell>
                        <TableCell className="font-medium">
                          <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)} className="text-emerald-700 dark:text-emerald-400 hover:underline">
                            {client?.full_name || 'Cliente'}
                          </Link>
                        </TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                        <TableCell>{credit.financiera || '-'}</TableCell>
                        <TableCell>{credit.modality || '-'}</TableCell>
                        <TableCell>{credit.term_months ? `${credit.term_months}m` : '-'}</TableCell>
                        <TableCell className="font-medium">{formatCurrency(credit.amount)}</TableCell>
                        <TableCell>{credit.cat ? `${credit.cat}%` : '-'}</TableCell>
                        <TableCell>
                          {services.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {services.map(s => (
                                <Badge key={s} variant="outline" className="text-xs text-amber-700 border-amber-300">{s}</Badge>
                              ))}
                            </div>
                          ) : <span className="text-slate-400">-</span>}
                        </TableCell>
                        <TableCell className="font-medium text-emerald-700">
                          {credit.commission_amount ? formatCurrency(credit.commission_amount) : <span className="text-slate-400 text-xs">No registrada</span>}
                        </TableCell>
                        <TableCell className="text-red-600">
                          {deductions > 0 ? `- ${formatCurrency(deductions)}` : '-'}
                        </TableCell>
                        <TableCell className="font-bold text-emerald-800 dark:text-emerald-300">
                          {credit.commission_amount ? formatCurrency(net) : <span className="text-slate-400 text-xs">-</span>}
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
                              <Button variant="default" size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleMarkAsPaid(credit)}>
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

      {/* Config Dialog */}
      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Costos de Servicios y Tarifas de Comisión</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-2">
            {/* Costos fijos */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Deducciones por Servicios</h3>
              <p className="text-xs text-slate-500 mb-3">Estos montos se descuentan de la comisión bruta cuando el crédito tiene el servicio aplicado.</p>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label>Costo Pantallazo (MXN)</Label>
                  <Input type="number" value={costPantallazo} onChange={e => setCostPantallazo(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label>Costo CFDI (MXN)</Label>
                  <Input type="number" value={costCFDI} onChange={e => setCostCFDI(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label>Costo Guía (MXN)</Label>
                  <Input type="number" value={costGuia} onChange={e => setCostGuia(Number(e.target.value))} />
                </div>
              </div>
              <Button className="mt-3 bg-emerald-600 hover:bg-emerald-700" onClick={saveConfig}>Guardar deducciones</Button>
            </div>

            <div className="border-t pt-4">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Tarifas de Comisión por Financiera / CAT / Plazo</h3>
              <CommissionRatesConfig />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Mark as Paid */}
      <AlertDialog open={!!confirmPaid} onOpenChange={() => setConfirmPaid(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Marcar comisión como pagada?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción registrará la comisión como pagada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={executeMarkAsPaid} className="bg-emerald-600 hover:bg-emerald-700">Confirmar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Export Report Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Reporte de Comisiones</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-slate-500">Selecciona el rango de fechas. Se exportarán todos los créditos autorizados en ese período.</p>
            <div className="space-y-1">
              <Label>Fecha desde</Label>
              <Input type="date" value={exportDateFrom} onChange={e => setExportDateFrom(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Fecha hasta</Label>
              <Input type="date" value={exportDateTo} onChange={e => setExportDateTo(e.target.value)} />
            </div>
            {(() => {
              const from = new Date(exportDateFrom + 'T00:00:00');
              const to = new Date(exportDateTo + 'T23:59:59');
              const reportCredits = authorizedCredits.filter(c => {
                const d = new Date(c.authorized_date || c.created_date);
                return d >= from && d <= to;
              });
              return (
                <div>
                  <p className="text-xs text-slate-500 mb-3">{reportCredits.length} crédito(s) en el período seleccionado.</p>
                  <div className="flex flex-col gap-2">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { const { headers, rows } = prepareExportData(reportCredits); exportToExcel(rows, headers, `comisiones_${exportDateFrom}_${exportDateTo}`); setExportOpen(false); }}>
                      <Download className="h-4 w-4 mr-2" /> Exportar Excel (.xlsx)
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => { const { headers, rows } = prepareExportData(reportCredits); exportToCSV(rows, headers, `comisiones_${exportDateFrom}_${exportDateTo}`); setExportOpen(false); }}>
                      <Download className="h-4 w-4 mr-2" /> Exportar CSV
                    </Button>
                  </div>
                </div>
              );
            })()}
          </div>
        </DialogContent>
      </Dialog>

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