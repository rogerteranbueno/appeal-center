import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, ExternalLink, CheckCircle, Clock, X, Lightbulb, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { formatDate } from '@/components/utils/creditUtils';

const PAGE_ROUTES = {
  Dashboard: '/',
  Clients: '/Clients',
  MesaControl: '/MesaControl',
  Comisiones: '/Comisiones',
  Advisors: '/Advisors',
  Tasks: '/Tasks',
  Reportes: '/Reportes',
  LeadScoring: '/LeadScoring',
  SabanaPagos: '/SabanaPagos',
  UsersAdmin: '/UsersAdmin',
  RolesAdmin: '/RolesAdmin',
  GlobalSearch: '/GlobalSearch',
  WorkflowAdmin: '/WorkflowAdmin',
  Historial: '/Historial',
  UserProfile: '/UserProfile',
};

const STATUS_CONFIG = {
  'Pendiente': { color: 'bg-amber-100 text-amber-800', icon: Clock },
  'En revisión': { color: 'bg-blue-100 text-blue-800', icon: Filter },
  'Implementado': { color: 'bg-emerald-100 text-emerald-800', icon: CheckCircle },
  'Descartado': { color: 'bg-slate-100 text-slate-600', icon: X },
};

export default function MejoraContinua() {
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPage, setFilterPage] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editNotes, setEditNotes] = useState('');

  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ['feedbacks'],
    queryFn: () => base44.entities.Feedback.list('-created_date'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Feedback.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Feedback.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feedbacks'] }),
  });

  const filtered = feedbacks.filter(f => {
    if (filterStatus !== 'all' && f.status !== filterStatus) return false;
    if (filterPage !== 'all' && f.page_name !== filterPage) return false;
    return true;
  });

  const pendingCount = feedbacks.filter(f => f.status === 'Pendiente' || !f.status).length;
  const uniquePages = [...new Set(feedbacks.map(f => f.page_name))].sort();

  const handleStatusChange = (id, status) => {
    updateMutation.mutate({ id, data: { status } });
  };

  const handleSaveNotes = (id) => {
    updateMutation.mutate({ id, data: { admin_notes: editNotes } });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-amber-500" />
            Mejora Continua
          </h1>
          <p className="text-slate-500 dark:text-slate-400">Sugerencias de los usuarios para mejorar las guías del portal</p>
        </div>
        {pendingCount > 0 && (
          <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg px-4 py-2">
            <span className="inline-flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6">{pendingCount > 99 ? '99+' : pendingCount}</span>
            <span className="text-sm text-amber-800 dark:text-amber-300 font-medium">sugerencias pendientes de atender</span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(STATUS_CONFIG).map(([status, config]) => {
          const count = feedbacks.filter(f => (f.status || 'Pendiente') === status).length;
          const Icon = config.icon;
          return (
            <Card key={status} className="border-0 shadow-sm dark:bg-slate-800 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setFilterStatus(filterStatus === status ? 'all' : status)}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center ${config.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{status}</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div className="space-y-1">
            <p className="text-xs text-slate-500">Estado</p>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {Object.keys(STATUS_CONFIG).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500">Página</p>
            <Select value={filterPage} onValueChange={setFilterPage}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las páginas</SelectItem>
                {uniquePages.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { setFilterStatus('all'); setFilterPage('all'); }}>
            Limpiar
          </Button>
        </CardContent>
      </Card>

      {/* Feedback List */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            Sugerencias ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-slate-400 text-center py-8">Cargando...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-slate-200 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500">No hay sugerencias con los filtros seleccionados</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(fb => {
                const statusCfg = STATUS_CONFIG[fb.status || 'Pendiente'];
                const Icon = statusCfg?.icon || Clock;
                const pageRoute = PAGE_ROUTES[fb.page_name];

                return (
                  <div key={fb.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-3 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{fb.comment}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Select value={fb.status || 'Pendiente'} onValueChange={(val) => handleStatusChange(fb.id, val)}>
                          <SelectTrigger className="w-36 h-7 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.keys(STATUS_CONFIG).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-600"
                          onClick={() => deleteMutation.mutate(fb.id)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{fb.user_name || fb.user_email}</span>
                        <span className="text-slate-400">·</span>
                        <span>{fb.user_email}</span>
                      </span>
                      <span className="text-slate-300">|</span>
                      <span>{formatDate(fb.created_date)}</span>
                      <span className="text-slate-300">|</span>
                      <div className="flex items-center gap-1">
                        <Badge variant="outline" className="text-xs py-0">{fb.page_name}</Badge>
                        {pageRoute && (
                          <Link to={pageRoute} className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 flex items-center gap-0.5 hover:underline">
                            <ExternalLink className="h-3 w-3" />
                            <span>Ir a la página</span>
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Admin notes */}
                    {editingId === fb.id ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editNotes}
                          onChange={e => setEditNotes(e.target.value)}
                          placeholder="Notas internas..."
                          className="text-xs min-h-[60px] resize-none"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 h-7 text-xs" onClick={() => handleSaveNotes(fb.id)}>Guardar nota</Button>
                          <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditingId(null)}>Cancelar</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {fb.admin_notes ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic flex-1">📝 {fb.admin_notes}</p>
                        ) : null}
                        <button
                          className="text-xs text-emerald-600 hover:underline"
                          onClick={() => { setEditingId(fb.id); setEditNotes(fb.admin_notes || ''); }}
                        >
                          {fb.admin_notes ? 'Editar nota' : '+ Agregar nota'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}