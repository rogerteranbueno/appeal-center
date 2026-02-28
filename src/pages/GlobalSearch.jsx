import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, Users, CreditCard, UserCog, CheckSquare, TrendingUp, Filter, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { formatCurrency } from '@/components/utils/creditUtils';

const ENTITY_CONFIG = {
  client:      { icon: Users,       color: 'bg-blue-100 text-blue-700',    label: 'Cliente' },
  credit:      { icon: CreditCard,  color: 'bg-emerald-100 text-emerald-700', label: 'Crédito' },
  advisor:     { icon: UserCog,     color: 'bg-purple-100 text-purple-700', label: 'Asesor' },
  task:        { icon: CheckSquare, color: 'bg-amber-100 text-amber-700',   label: 'Tarea' },
  opportunity: { icon: TrendingUp,  color: 'bg-rose-100 text-rose-700',     label: 'Oportunidad' },
};

export default function GlobalSearch() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const initialQ = urlParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [inputValue, setInputValue] = useState(initialQ);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [entityFilter, setEntityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  // Raw data cache
  const [rawData, setRawData] = useState({ clients: [], credits: [], advisors: [], tasks: [], opportunities: [] });

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (query.trim().length >= 2) applySearch();
    else setResults([]);
  }, [query, entityFilter, statusFilter, dateRange, rawData]);

  const loadAllData = async () => {
    setLoading(true);
    const [clients, credits, advisors, tasks, opportunities] = await Promise.all([
      base44.entities.Client.list(),
      base44.entities.Credit.list(),
      base44.entities.Advisor.list(),
      base44.entities.Task.list(),
      base44.entities.Opportunity.list(),
    ]);
    setRawData({ clients, credits, advisors, tasks, opportunities });
    setLoading(false);
  };

  const applySearch = () => {
    const lq = query.toLowerCase();
    const { clients, credits, advisors, tasks, opportunities } = rawData;
    let matched = [];

    const inDate = (dateStr) => {
      if (!dateStr) return true;
      if (dateRange.from && dateStr < dateRange.from) return false;
      if (dateRange.to && dateStr > dateRange.to) return false;
      return true;
    };

    if (entityFilter === 'all' || entityFilter === 'client') {
      clients.filter(c =>
        (c.full_name?.toLowerCase().includes(lq) || c.phone?.includes(lq) || c.rfc?.toLowerCase().includes(lq) || c.curp?.toLowerCase().includes(lq)) &&
        (statusFilter === 'all' || c.pipeline_stage === statusFilter || c.classification === statusFilter) &&
        inDate(c.created_date?.split('T')[0])
      ).forEach(c => matched.push({
        type: 'client', id: c.id,
        title: c.full_name,
        subtitle: c.phone || '',
        meta: c.pipeline_stage || c.classification || '',
        date: c.created_date,
        data: c
      }));
    }

    if (entityFilter === 'all' || entityFilter === 'credit') {
      credits.filter(cr =>
        (cr.financiera?.toLowerCase().includes(lq) || cr.client_id?.includes(lq) || String(cr.amount || '').includes(lq)) &&
        (statusFilter === 'all' || cr.status === statusFilter) &&
        inDate(cr.start_date || cr.created_date?.split('T')[0])
      ).forEach(cr => matched.push({
        type: 'credit', id: cr.id,
        title: `Crédito ${formatCurrency(cr.amount)}`,
        subtitle: cr.financiera || '',
        meta: cr.status || '',
        date: cr.start_date || cr.created_date,
        data: cr
      }));
    }

    if (entityFilter === 'all' || entityFilter === 'advisor') {
      advisors.filter(a =>
        (a.name?.toLowerCase().includes(lq) || a.email?.toLowerCase().includes(lq) || a.location?.toLowerCase().includes(lq)) &&
        inDate(a.created_date?.split('T')[0])
      ).forEach(a => matched.push({
        type: 'advisor', id: a.id,
        title: a.name,
        subtitle: a.email || a.location || '',
        meta: a.active ? 'Activo' : 'Inactivo',
        date: a.created_date,
        data: a
      }));
    }

    if (entityFilter === 'all' || entityFilter === 'task') {
      tasks.filter(t =>
        (t.title?.toLowerCase().includes(lq) || t.description?.toLowerCase().includes(lq)) &&
        (statusFilter === 'all' || t.status === statusFilter || t.priority === statusFilter) &&
        inDate(t.due_date || t.created_date?.split('T')[0])
      ).forEach(t => matched.push({
        type: 'task', id: t.id,
        title: t.title,
        subtitle: t.assigned_to || '',
        meta: t.status || '',
        date: t.due_date,
        data: t
      }));
    }

    if (entityFilter === 'all' || entityFilter === 'opportunity') {
      opportunities.filter(o =>
        (o.name?.toLowerCase().includes(lq) || o.notes?.toLowerCase().includes(lq)) &&
        (statusFilter === 'all' || o.stage === statusFilter) &&
        inDate(o.expected_close_date || o.created_date?.split('T')[0])
      ).forEach(o => matched.push({
        type: 'opportunity', id: o.id,
        title: o.name,
        subtitle: formatCurrency(o.value),
        meta: o.stage || '',
        date: o.expected_close_date,
        data: o
      }));
    }

    setResults(matched);
  };

  const handleNavigate = (item) => {
    if (item.type === 'client') navigate(createPageUrl(`ClientDetail?id=${item.id}`));
    else if (item.type === 'advisor') navigate(createPageUrl('Advisors'));
    else if (item.type === 'task') navigate(createPageUrl('Tasks'));
    else if (item.type === 'opportunity') navigate(createPageUrl('Opportunities'));
    else if (item.type === 'credit') navigate(createPageUrl('MesaControl'));
  };

  const clearFilters = () => {
    setEntityFilter('all');
    setStatusFilter('all');
    setDateRange({ from: '', to: '' });
  };

  const hasFilters = entityFilter !== 'all' || statusFilter !== 'all' || dateRange.from || dateRange.to;

  const statusOptions = {
    all: [],
    client: ['Prospecto', 'Interesado', 'Oferta', 'Contrato', 'Activo', 'Nuevo', 'VIP', 'Regular', 'Blacklist'],
    credit: ['Iniciado', 'En espera de saldos', 'En Proceso', 'Autorizado', 'Cancelado'],
    advisor: ['Activo', 'Inactivo'],
    task: ['Por hacer', 'En progreso', 'En revisión', 'Completada', 'Cancelada', 'Baja', 'Media', 'Alta', 'Urgente'],
    opportunity: ['Prospecto', 'Calificado', 'Propuesta', 'Negociación', 'Ganado', 'Perdido'],
  };

  const currentStatusOptions = entityFilter === 'all' ? [] : (statusOptions[entityFilter] || []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Búsqueda Global</h1>
        <p className="text-slate-500 text-sm mt-1">Busca en clientes, créditos, asesores, tareas y oportunidades</p>
      </div>

      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && setQuery(inputValue)}
          placeholder="Buscar por nombre, RFC, teléfono, monto..."
          className="pl-10 h-11 text-base"
          autoFocus
        />
        <Button
          size="sm"
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-600 hover:bg-emerald-700"
          onClick={() => setQuery(inputValue)}
        >
          Buscar
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <Filter className="h-4 w-4 text-slate-400" />
        <Select value={entityFilter} onValueChange={setEntityFilter}>
          <SelectTrigger className="w-40 h-8 text-sm">
            <SelectValue placeholder="Entidad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las entidades</SelectItem>
            <SelectItem value="client">Clientes</SelectItem>
            <SelectItem value="credit">Créditos</SelectItem>
            <SelectItem value="advisor">Asesores</SelectItem>
            <SelectItem value="task">Tareas</SelectItem>
            <SelectItem value="opportunity">Oportunidades</SelectItem>
          </SelectContent>
        </Select>

        {currentStatusOptions.length > 0 && (
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44 h-8 text-sm">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              {currentStatusOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        )}

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500">Desde</label>
          <input
            type="date"
            value={dateRange.from}
            onChange={e => setDateRange(d => ({ ...d, from: e.target.value }))}
            className="h-8 border border-slate-200 rounded-md px-2 text-sm dark:bg-slate-800 dark:border-slate-600"
          />
          <label className="text-xs text-slate-500">Hasta</label>
          <input
            type="date"
            value={dateRange.to}
            onChange={e => setDateRange(d => ({ ...d, to: e.target.value }))}
            className="h-8 border border-slate-200 rounded-md px-2 text-sm dark:bg-slate-800 dark:border-slate-600"
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-xs text-slate-500">
            <X className="h-3 w-3 mr-1" /> Limpiar filtros
          </Button>
        )}
      </div>

      {/* Results */}
      {loading && (
        <div className="text-center text-slate-400 py-12">Cargando datos...</div>
      )}

      {!loading && query.length >= 2 && (
        <div>
          <p className="text-sm text-slate-500 mb-3">{results.length} resultado{results.length !== 1 ? 's' : ''} para "<strong>{query}</strong>"</p>
          {results.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Search className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No se encontraron resultados</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {results.map((item, i) => {
                const cfg = ENTITY_CONFIG[item.type];
                const Icon = cfg.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleNavigate(item)}
                    className="w-full flex items-center gap-4 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md hover:border-emerald-300 transition-all text-left"
                  >
                    <div className={`p-2 rounded-lg ${cfg.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                      {item.subtitle && <p className="text-sm text-slate-400 truncate">{item.subtitle}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge className={`text-xs ${cfg.color} border-0`}>{cfg.label}</Badge>
                      {item.meta && <span className="text-xs text-slate-400">{item.meta}</span>}
                      {item.date && <span className="text-xs text-slate-300">{new Date(item.date).toLocaleDateString('es-MX')}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!loading && query.length < 2 && (
        <div className="text-center py-16 text-slate-300">
          <Search className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-slate-400">Escribe al menos 2 caracteres para buscar</p>
        </div>
      )}
    </div>
  );
}