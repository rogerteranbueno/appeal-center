import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  History, User, Download, Edit, Trash2, Plus, CheckCircle,
  XCircle, FileText, DollarSign, ToggleLeft, Search, Filter, RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/components/utils/creditUtils';

const ACTION_CONFIG = {
  create:    { label: 'Creación',     color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200', icon: Plus },
  update:    { label: 'Actualización',color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',             icon: Edit },
  delete:    { label: 'Eliminación',  color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',                 icon: Trash2 },
  download:  { label: 'Descarga',     color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',     icon: Download },
  export:    { label: 'Exportación',  color: 'bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200',     icon: FileText },
  paid:      { label: 'Pago',         color: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',         icon: DollarSign },
  cancel:    { label: 'Cancelación',  color: 'bg-red-100 text-red-800',                                                   icon: XCircle },
  authorize: { label: 'Autorización', color: 'bg-emerald-100 text-emerald-800',                                           icon: CheckCircle },
  toggle:    { label: 'Cambio campo', color: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200',         icon: ToggleLeft },
  login:     { label: 'Acceso',       color: 'bg-sky-100 text-sky-800',                                                   icon: User },
  view:      { label: 'Consulta',     color: 'bg-slate-100 text-slate-700',                                               icon: Search },
};

const ENTITY_LABELS = {
  Client: 'Cliente', Credit: 'Crédito', Task: 'Tarea', Role: 'Rol',
  User: 'Usuario', Advisor: 'Asesor', Opportunity: 'Oportunidad',
  Communication: 'Comunicación', Comision: 'Comisión', Reporte: 'Reporte', Sistema: 'Sistema',
};

const FIELD_LABELS = {
  full_name: 'Nombre', phone: 'Teléfono', status: 'Estado', amount: 'Monto',
  commission_status: 'Estado comisión', authorized_date: 'Fecha autorización',
  guia: 'Guía', pantallazo: 'Pantallazo', cfdi: 'CFDI',
  modality: 'Modalidad', term_months: 'Plazo', financiera: 'Financiera',
  advisor_id: 'Asesor', product_type: 'Producto', sales_channel: 'Canal',
};

function formatValue(value) {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function ActionIcon({ action }) {
  const cfg = ACTION_CONFIG[action] || ACTION_CONFIG.update;
  const Icon = cfg.icon;
  return (
    <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
      <Icon className="h-4 w-4" />
    </div>
  );
}

function LogEntry({ log }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = ACTION_CONFIG[log.action] || ACTION_CONFIG.update;
  const hasChanges = log.changes && Object.keys(log.changes).length > 0;
  const hasMetadata = log.changes && Object.keys(log.changes).some(k => !['old', 'new'].includes(k));

  return (
    <div className="flex gap-3 group">
      <div className="flex flex-col items-center">
        <ActionIcon action={log.action} />
        <div className="w-px flex-1 bg-slate-200 dark:bg-slate-700 mt-1 min-h-[16px]" />
      </div>
      <div className="pb-4 flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={`text-xs ${cfg.color}`}>{cfg.label}</Badge>
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{log.description}</span>
            {log.entity_type && (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                · {ENTITY_LABELS[log.entity_type] || log.entity_type}
              </span>
            )}
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
            {formatDate(log.created_date)} {new Date(log.created_date).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
          <User className="h-3 w-3" />
          <span>{log.changed_by_name || log.changed_by}</span>
        </div>

        {(hasChanges || hasMetadata) && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 hover:underline"
          >
            {expanded ? 'Ocultar detalle' : 'Ver detalle'}
          </button>
        )}

        {expanded && hasChanges && (
          <div className="mt-2 space-y-1">
            {Object.entries(log.changes).map(([field, values]) => {
              if (values && typeof values === 'object' && 'old' in values) {
                return (
                  <div key={field} className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {FIELD_LABELS[field] || field}:
                    </span>
                    <div className="ml-2 mt-0.5 flex items-center gap-1 flex-wrap">
                      <span className="text-red-500 line-through">{formatValue(values.old)}</span>
                      <span className="text-slate-400">→</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{formatValue(values.new)}</span>
                    </div>
                  </div>
                );
              }
              return (
                <div key={field} className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{field}:</span>
                  <span className="ml-2 text-slate-600 dark:text-slate-400">{formatValue(values)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Historial() {
  const [filterAction, setFilterAction] = useState('all');
  const [filterEntity, setFilterEntity] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 50;

  const { data: logs = [], isLoading, refetch } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => base44.entities.AuditLog.list('-created_date', 500),
    refetchInterval: 30000,
  });

  const uniqueUsers = useMemo(() => {
    const map = {};
    logs.forEach(l => { if (l.changed_by) map[l.changed_by] = l.changed_by_name || l.changed_by; });
    return Object.entries(map);
  }, [logs]);

  const filtered = useMemo(() => {
    return logs.filter(log => {
      if (filterAction !== 'all' && log.action !== filterAction) return false;
      if (filterEntity !== 'all' && log.entity_type !== filterEntity) return false;
      if (filterUser !== 'all' && log.changed_by !== filterUser) return false;
      if (filterDateFrom) {
        const d = new Date(log.created_date);
        if (d < new Date(filterDateFrom)) return false;
      }
      if (filterDateTo) {
        const d = new Date(log.created_date);
        if (d > new Date(filterDateTo + 'T23:59:59')) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        if (
          !log.description?.toLowerCase().includes(q) &&
          !log.changed_by_name?.toLowerCase().includes(q) &&
          !log.changed_by?.toLowerCase().includes(q)
        ) return false;
      }
      return true;
    });
  }, [logs, filterAction, filterEntity, filterUser, filterDateFrom, filterDateTo, search]);

  const paginated = filtered.slice(0, page * PAGE_SIZE);

  // Summary stats
  const today = new Date().toDateString();
  const todayCount = logs.filter(l => new Date(l.created_date).toDateString() === today).length;
  const actionCounts = useMemo(() => {
    const c = {};
    logs.forEach(l => { c[l.action] = (c[l.action] || 0) + 1; });
    return c;
  }, [logs]);

  const clearFilters = () => {
    setFilterAction('all'); setFilterEntity('all'); setFilterUser('all');
    setFilterDateFrom(''); setFilterDateTo(''); setSearch(''); setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="h-6 w-6 text-purple-600" />
            Historial del Sistema
          </h1>
          <p className="text-slate-500 dark:text-slate-400">Registro completo de todos los cambios y acciones</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualizar
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total registros</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{logs.length}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Hoy</p>
            <p className="text-2xl font-bold text-purple-700 dark:text-purple-400">{todayCount}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Actualizaciones</p>
            <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{actionCounts.update || 0}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Descargas / Exportaciones</p>
            <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">
              {(actionCounts.download || 0) + (actionCounts.export || 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Descripción o usuario..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="pl-9 w-52"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Tipo de acción</Label>
              <Select value={filterAction} onValueChange={v => { setFilterAction(v); setPage(1); }}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {Object.entries(ACTION_CONFIG).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Módulo</Label>
              <Select value={filterEntity} onValueChange={v => { setFilterEntity(v); setPage(1); }}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {Object.entries(ENTITY_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Usuario</Label>
              <Select value={filterUser} onValueChange={v => { setFilterUser(v); setPage(1); }}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los usuarios</SelectItem>
                  {uniqueUsers.map(([email, name]) => (
                    <SelectItem key={email} value={email}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Desde</Label>
              <Input type="date" value={filterDateFrom} onChange={e => { setFilterDateFrom(e.target.value); setPage(1); }} className="w-36" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-slate-500">Hasta</Label>
              <Input type="date" value={filterDateTo} onChange={e => { setFilterDateTo(e.target.value); setPage(1); }} className="w-36" />
            </div>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <History className="h-5 w-5 text-purple-600" />
            Eventos ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <History className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">No hay registros con los filtros seleccionados</p>
            </div>
          ) : (
            <div className="space-y-0 pl-2">
              {paginated.map((log, idx) => (
                <LogEntry key={log.id || idx} log={log} />
              ))}
              {paginated.length < filtered.length && (
                <div className="text-center pt-4">
                  <Button variant="outline" onClick={() => setPage(p => p + 1)}>
                    Cargar más ({filtered.length - paginated.length} restantes)
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}