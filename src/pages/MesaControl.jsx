import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Eye, CheckCircle, Plus, Search, UserPlus, XCircle, Clipboard, Download, Pencil, Trash2, Bell, Archive } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import AddTramiteDialog from '@/components/mesa/AddTramiteDialog';
import CreditFormDialog from '@/components/clients/CreditFormDialog';
import ClientFormDialog from '@/components/clients/ClientFormDialog';
import BitacoraDialog from '@/components/mesa/BitacoraDialog';
import ProtectedAction from '@/components/permissions/ProtectedAction';
import { usePermissions } from '@/components/permissions/usePermissions';
import { useAuditLog } from '@/components/audit/useAuditLog';
import { toast } from 'sonner';

export default function MesaControl() {
  const queryClient = useQueryClient();
  const [tramiteDialogOpen, setTramiteDialogOpen] = useState(false);
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [bitacoraDialogOpen, setBitacoraDialogOpen] = useState(false);
  const [selectedCreditForBitacora, setSelectedCreditForBitacora] = useState(null);
  const [editingCredit, setEditingCredit] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [deleteCredit, setDeleteCredit] = useState(null);
  const [filterMonth, setFilterMonth] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterAdvisor, setFilterAdvisor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('active'); // 'active' = excluye Autorizado+Pagado
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const { can, isAdmin, currentUser } = usePermissions();
  const { logChange } = useAuditLog();
  const canDownloadReports = () => isAdmin || can('reports', 'download');

  const isFirstLoad = useRef(true);
  const prevCreditsRef = useRef(null);

  const MONTHS = [
    { value: '0', label: 'Enero' }, { value: '1', label: 'Febrero' }, { value: '2', label: 'Marzo' },
    { value: '3', label: 'Abril' }, { value: '4', label: 'Mayo' }, { value: '5', label: 'Junio' },
    { value: '6', label: 'Julio' }, { value: '7', label: 'Agosto' }, { value: '8', label: 'Septiembre' },
    { value: '9', label: 'Octubre' }, { value: '10', label: 'Noviembre' }, { value: '11', label: 'Diciembre' },
  ];

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date')
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  // Notificaciones en tiempo real usando subscribe
  useEffect(() => {
    const unsubscribe = base44.entities.Credit.subscribe((event) => {
      queryClient.invalidateQueries({ queryKey: ['credits'] });

      if (event.type === 'create') {
        toast('🆕 Nuevo trámite registrado', {
          description: 'Un nuevo crédito fue agregado a la mesa de control.',
          duration: 5000,
        });
      } else if (event.type === 'update' && event.data) {
        const oldStatus = event.old_data?.status;
        const newStatus = event.data?.status;
        if (oldStatus && newStatus && oldStatus !== newStatus) {
          const statusColors = {
            'Autorizado': '✅',
            'Cancelado': '❌',
            'Enviado': '📤',
            'En Proceso': '🔄',
            'En espera de saldos': '⏳',
          };
          const icon = statusColors[newStatus] || '🔔';
          toast(`${icon} Cambio de estatus`, {
            description: `Crédito cambió de "${oldStatus}" a "${newStatus}"`,
            duration: 6000,
          });
        }
      }
    });

    return () => unsubscribe();
  }, [queryClient]);

  const updateCreditMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Credit.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const createCreditMutation = useMutation({
    mutationFn: (data) => base44.entities.Credit.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const createClientMutation = useMutation({
    mutationFn: (data) => base44.entities.Client.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const deleteCreditMutation = useMutation({
    mutationFn: (id) => base44.entities.Credit.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const handleAuthorize = async (credit) => {
    setConfirmAction({ type: 'authorize', credit });
  };

  const handleReject = async (credit) => {
    setConfirmAction({ type: 'reject', credit });
  };

  const executeConfirmedAction = async () => {
    const oldCredit = confirmAction.credit;
    if (confirmAction.type === 'authorize') {
      // Use local date to avoid timezone offset issues
      const now = new Date();
      const localDate = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const newData = { status: 'Autorizado', authorized_date: localDate };
      await updateCreditMutation.mutateAsync({ id: oldCredit.id, data: newData });
      await logChange('Credit', oldCredit.id, 'update', oldCredit, { ...oldCredit, ...newData });
    } else if (confirmAction.type === 'reject') {
      const newData = { status: 'Cancelado' };
      await updateCreditMutation.mutateAsync({ id: oldCredit.id, data: newData });
      await logChange('Credit', oldCredit.id, 'update', oldCredit, { ...oldCredit, ...newData });
    }
    setConfirmAction(null);
  };

  const handleDeleteCredit = async () => {
    if (deleteCredit) {
      await logChange('Credit', deleteCredit.id, 'delete', deleteCredit, null);
      await deleteCreditMutation.mutateAsync(deleteCredit.id);
      setDeleteCredit(null);
    }
  };

  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setCreditDialogOpen(true);
  };

  const handleSaveCredit = async (data) => {
    if (editingCredit) {
      await updateCreditMutation.mutateAsync({ id: editingCredit.id, data });
      await logChange('Credit', editingCredit.id, 'update', editingCredit, { ...editingCredit, ...data });
      setEditingCredit(null);
    } else {
      const created = await createCreditMutation.mutateAsync({
        ...data,
        registered_by: currentUser?.email || 'Desconocido'
      });
      await logChange('Credit', created?.id || 'new', 'create', null, data);
      setSelectedClient(null);
    }
    setCreditDialogOpen(false);
  };

  const handleCheckboxChange = async (credit, field, val) => {
    const oldData = { ...credit };
    const newData = { [field]: !!val };
    await updateCreditMutation.mutateAsync({ id: credit.id, data: newData });
    await logChange('Credit', credit.id, 'update', oldData, { ...oldData, ...newData });
  };

  const prepareExportData = () => {
    const headers = ['Fecha', 'Cliente', 'Teléfono', 'Producto', 'Modalidad', 'Canal', 'Monto', 'Plazo', 'CAT', 'Tasa', 'Asesor', 'Financiera', 'Estatus', 'Complementos'];
    const rows = filteredCredits.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      const complemento = [
        credit.guia ? 'Guía' : '',
        credit.pantallazo ? 'Pantallazo' : '',
        credit.cfdi ? 'CFDI' : ''
      ].filter(Boolean).join(', ');
      return [
        credit.authorized_date ? formatDate(credit.authorized_date) : '',
        client?.full_name || '',
        client?.phone || '',
        credit.product_type || '',
        credit.modality || '',
        credit.sales_channel || '',
        credit.amount || 0,
        credit.term_months || '',
        credit.cat ? `${credit.cat}%` : '',
        credit.tasa ? `${credit.tasa}%` : '',
        advisor?.name || '',
        credit.financiera || '',
        credit.status || '',
        complemento
      ];
    });
    return { headers, rows };
  };

  const handleSaveClient = async (data) => {
    const newClient = await createClientMutation.mutateAsync(data);
    setClientDialogOpen(false);
    setSelectedClient(newClient);
    setCreditDialogOpen(true);
  };

  // Años disponibles
  const availableYears = Array.from(new Set(credits.map(c => {
    const d = new Date(c.authorized_date || c.created_date);
    return d.getFullYear();
  }).filter(Boolean))).sort((a, b) => b - a);
  if (!availableYears.includes(new Date().getFullYear())) availableYears.unshift(new Date().getFullYear());

  // Todos los créditos excepto cancelados
  const creditsInProcess = credits.filter(c => c.status !== 'Cancelado');

  const filteredCredits = creditsInProcess.filter(credit => {
    // Filtro principal: si 'active', ocultar TODOS los Autorizados (ya están en Comisiones)
    if (filterStatus === 'active') {
      if (credit.status === 'Autorizado') return false;
    } else if (filterStatus !== 'all') {
      if (credit.status !== filterStatus) return false;
    }
    // Filtro asesor
    if (filterAdvisor !== 'all' && credit.advisor_id !== filterAdvisor) return false;
    // Filtro mes/año
    if (filterMonth !== 'all' || filterYear !== 'all') {
      const dateStr = credit.authorized_date || credit.created_date;
      if (dateStr) {
        const d = new Date(dateStr);
        if (filterMonth !== 'all' && d.getMonth() !== Number(filterMonth)) return false;
        if (filterYear !== 'all' && d.getFullYear() !== Number(filterYear)) return false;
      }
    }
    // Filtro fecha desde/hasta
    if (filterDateFrom || filterDateTo) {
      const dateStr = credit.authorized_date || credit.created_date;
      if (!dateStr) return false;
      const d = new Date(dateStr);
      if (filterDateFrom && d < new Date(filterDateFrom)) return false;
      if (filterDateTo && d > new Date(filterDateTo + 'T23:59:59')) return false;
    }
    // Búsqueda por texto
    if (!searchFilter) return true;
    const client = clients.find(c => c.id === credit.client_id);
    const query = searchFilter.toLowerCase();
    return client?.full_name?.toLowerCase().includes(query) ||
           client?.phone?.includes(query);
  });

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mesa de Control</h1>
          <p className="text-slate-500 dark:text-slate-400">Créditos en proceso de autorización</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-full">
            <Bell className="h-3 w-3" />
            <span>Alertas en tiempo real activas</span>
          </div>
          {canDownloadReports() && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => { const { headers, rows } = prepareExportData(); exportToExcel(rows, headers, 'mesa_control'); }}>Excel (.xlsx)</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { const { headers, rows } = prepareExportData(); exportToPDF(rows, headers, 'mesa_control', 'Mesa de Control'); }}>PDF</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { const { headers, rows } = prepareExportData(); exportToCSV(rows, headers, 'mesa_control'); }}>CSV</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <Button variant="outline" onClick={() => setTramiteDialogOpen(true)} className="border-2 border-slate-300 dark:border-slate-600">
          <Plus className="h-4 w-4 mr-2" />
          Añadir trámite
          <div className="ml-2 flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs">
            <Search className="h-3 w-3" />
            Buscar cliente
          </div>
        </Button>
        <Button variant="outline" onClick={() => setClientDialogOpen(true)} className="border-2 border-slate-300 dark:border-slate-600">
          <UserPlus className="h-4 w-4 mr-2" />
          Nuevo cliente
        </Button>
      </div>

      {/* Filters */}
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
                  {availableYears.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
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
              <Label className="text-xs text-slate-500">Vista</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">En proceso (oculta cerrados)</SelectItem>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Iniciado">Iniciado</SelectItem>
                  <SelectItem value="En Proceso">En Proceso</SelectItem>
                  <SelectItem value="Enviado">Enviado</SelectItem>
                  <SelectItem value="En espera de saldos">En espera de saldos</SelectItem>
                  <SelectItem value="Autorizado">Autorizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Nombre o teléfono..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="pl-10 w-52"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Fecha desde</Label>
              <Input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="w-36" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Fecha hasta</Label>
              <Input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className="w-36" />
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setFilterMonth('all'); setFilterYear('all'); setFilterAdvisor('all'); setFilterStatus('active'); setSearchFilter(''); setFilterDateFrom(''); setFilterDateTo(''); }}>
              Limpiar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm dark:bg-slate-800" id="credits-table">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-600" />
            Créditos en Proceso ({filteredCredits.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filterStatus === 'active' && credits.filter(c => c.status === 'Autorizado').length > 0 && (
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500 bg-slate-50 dark:bg-slate-700/40 rounded-lg px-3 py-2">
              <Archive className="h-4 w-4" />
              <span>{credits.filter(c => c.status === 'Autorizado').length} créditos autorizados ocultos (ver en Comisiones).</span>
              <button className="text-emerald-700 underline" onClick={() => setFilterStatus('Autorizado')}>Ver autorizados</button>
            </div>
          )}
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : filteredCredits.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No hay créditos en proceso</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead>Guía</TableHead>
                    <TableHead>Pantallazo</TableHead>
                    <TableHead>CFDI</TableHead>
                    <TableHead>CAT</TableHead>
                    <TableHead>Tasa</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead>Financiera</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);

                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm">{formatDate(credit.created_date)}</TableCell>
                        <TableCell>
                          <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)} className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium">
                            {client?.full_name || 'Cliente'}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{credit.product_type || '-'}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{formatCurrency(credit.amount)}</TableCell>
                        <TableCell>{credit.term_months ? `${credit.term_months}m` : '-'}</TableCell>
                        <TableCell>{credit.modality || '-'}</TableCell>
                        <TableCell>
                          <Checkbox checked={!!credit.guia} onCheckedChange={(val) => handleCheckboxChange(credit, 'guia', val)} />
                        </TableCell>
                        <TableCell>
                          <Checkbox checked={!!credit.pantallazo} onCheckedChange={(val) => handleCheckboxChange(credit, 'pantallazo', val)} />
                        </TableCell>
                        <TableCell>
                          <Checkbox checked={!!credit.cfdi} onCheckedChange={(val) => handleCheckboxChange(credit, 'cfdi', val)} />
                        </TableCell>
                        <TableCell>{credit.cat ? `${credit.cat}%` : '-'}</TableCell>
                        <TableCell>{credit.tasa ? `${credit.tasa}%` : '-'}</TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                        <TableCell>{credit.financiera || '-'}</TableCell>
                        <TableCell>
                          <Badge className={
                            credit.status === 'Autorizado' ? 'bg-emerald-100 text-emerald-800' :
                            credit.status === 'Enviado' ? 'bg-yellow-100 text-yellow-800' :
                            credit.status === 'En espera de saldos' ? 'bg-amber-100 text-amber-800' :
                            credit.status === 'Iniciado' ? 'bg-slate-100 text-slate-800' :
                            'bg-blue-100 text-blue-800'
                          }>
                            {credit.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setSelectedCreditForBitacora(credit.id); setBitacoraDialogOpen(true); }} title="Bitácora">
                              <Clipboard className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { setEditingCredit(credit); setCreditDialogOpen(true); }} title="Editar">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}>
                              <Button variant="ghost" size="icon" title="Ver cliente">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <ProtectedAction entity="credits" action="edit">
                              <Button variant="default" size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleAuthorize(credit)}>
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            </ProtectedAction>
                            <ProtectedAction entity="credits" action="edit">
                              <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleReject(credit)}>
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </ProtectedAction>
                            <ProtectedAction entity="credits" action="delete">
                              <Button variant="ghost" size="icon" onClick={() => setDeleteCredit(credit)} title="Eliminar">
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </ProtectedAction>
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

      {/* Dialogs */}
      <AddTramiteDialog open={tramiteDialogOpen} onOpenChange={setTramiteDialogOpen} clients={clients} onSelectClient={handleSelectClient} />

      <CreditFormDialog
        open={creditDialogOpen}
        onOpenChange={(open) => { setCreditDialogOpen(open); if (!open) setEditingCredit(null); }}
        credit={editingCredit}
        clientId={editingCredit?.client_id || selectedClient?.id}
        advisors={advisors}
        onSave={handleSaveCredit}
      />

      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmAction?.type === 'authorize' ? '¿Autorizar crédito?' : '¿Rechazar crédito?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === 'authorize'
                ? 'Esta acción marcará el crédito como autorizado y registrará la fecha.'
                : 'Esta acción marcará el crédito como cancelado.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={executeConfirmedAction} className={confirmAction?.type === 'authorize' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}>
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteCredit} onOpenChange={() => setDeleteCredit(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar crédito?</AlertDialogTitle>
            <AlertDialogDescription>Esta acción eliminará permanentemente el crédito. Esta acción no se puede deshacer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCredit} className="bg-red-600 hover:bg-red-700">Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ClientFormDialog open={clientDialogOpen} onOpenChange={setClientDialogOpen} client={null} allClients={clients} advisors={advisors} onSave={handleSaveClient} />

      <BitacoraDialog open={bitacoraDialogOpen} onOpenChange={setBitacoraDialogOpen} creditId={selectedCreditForBitacora} />
    </div>
  );
}