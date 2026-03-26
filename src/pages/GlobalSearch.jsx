import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, Users, CreditCard, UserCog, CheckSquare, TrendingUp, Filter, X, Phone, Mail, MapPin, ChevronDown, ChevronUp, ExternalLink, Calendar, DollarSign } from 'lucide-react';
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
  const [expandedId, setExpandedId] = useState(null);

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

  const toggleExpand = (itemKey) => {
    setExpandedId(prev => prev === itemKey ? null : itemKey);
  };

  const renderExpandedDetail = (item) => {
    const d = item.data;
    if (item.type === 'client') {
      const clientCredits = rawData.credits.filter(cr => cr.client_id === d.id);
      return (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-3 text-sm">
          <div className="space-y-2">
            {d.phone && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Phone className="h-4 w-4 text-slate-400" />{d.phone}</div>}
            {d.rfc && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">RFC:</span>{d.rfc}</div>}
            {d.curp && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">CURP:</span>{d.curp}</div>}
            {d.employee_number && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">No. Emp:</span>{d.employee_number}</div>}
            {d.bank && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Banco:</span>{d.bank}</div>}
            {d.convenio && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Convenio:</span>{d.convenio}</div>}
          </div>
          <div className="space-y-2">
            {d.income && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><DollarSign className="h-4 w-4 text-slate-400" />{formatCurrency(d.income)} / {d.income_frequency || 'mes'}</div>}
            {d.classification && <div><Badge variant="outline">{d.classification}</Badge></div>}
            {d.notes && <div className="text-slate-500 text-xs italic">{d.notes}</div>}
            {clientCredits.length > 0 && (
              <div className="mt-2">
                <p className="text-xs font-semibold text-slate-500 mb-1">{clientCredits.length} crédito(s):</p>
                {clientCredits.slice(0, 3).map(cr => (
                  <div key={cr.id} className="text-xs text-slate-600 dark:text-slate-300">• {cr.financiera || 'Sin financiera'} — {formatCurrency(cr.amount)} — <span className="text-slate-400">{cr.status}</span></div>
                ))}
              </div>
            )}
          </div>
          <div className="col-span-2">
            <Button size="sm" variant="outline" onClick={() => navigate(createPageUrl(`ClientDetail?id=${d.id}`))} className="text-emerald-700 border-emerald-300 hover:bg-emerald-50">
              <ExternalLink className="h-3 w-3 mr-1" /> Ver expediente completo
            </Button>
          </div>
        </div>
      );
    }
    if (item.type === 'advisor') {
      const advisorCredits = rawData.credits.filter(cr => cr.advisor_id === d.id);
      const authorized = advisorCredits.filter(cr => cr.status === 'Autorizado' || cr.status === 'Activo');
      return (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-3 text-sm">
          <div className="space-y-2">
            {d.email && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Mail className="h-4 w-4 text-slate-400" />{d.email}</div>}
            {d.phone && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><Phone className="h-4 w-4 text-slate-400" />{d.phone}</div>}
            {d.location && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><MapPin className="h-4 w-4 text-slate-400" />{d.location}</div>}
            {d.bank_name && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Banco:</span> {d.bank_name}</div>}
            {d.bank_account && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Cuenta:</span> {d.bank_account}</div>}
          </div>
          <div className="space-y-2">
            <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Clasificación:</span> {d.classification || '-'}</div>
            <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Total créditos:</span> {advisorCredits.length}</div>
            <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Autorizados:</span> {authorized.length}</div>
            {d.is_coordinator && <Badge variant="outline" className="text-purple-700 border-purple-300">Coordinador</Badge>}
          </div>
        </div>
      );
    }
    if (item.type === 'credit') {
      const client = rawData.clients.find(c => c.id === d.client_id);
      const advisor = rawData.advisors.find(a => a.id === d.advisor_id);
      return (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-2 text-sm">
          {client && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Cliente:</span> {client.full_name}</div>}
          {advisor && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Asesor:</span> {advisor.name}</div>}
          {d.product_type && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Producto:</span> {d.product_type}</div>}
          {d.term_months && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Plazo:</span> {d.term_months} meses</div>}
          {d.authorized_date && <div className="text-slate-600 dark:text-slate-300"><span className="text-slate-400 text-xs font-semibold">Autorizado:</span> {new Date(d.authorized_date).toLocaleDateString('es-MX')}</div>}
          <div className="col-span-2 mt-1">
            <Button size="sm" variant="outline" onClick={() => navigate(createPageUrl('MesaControl'))} className="text-emerald-700 border-emerald-300 hover:bg-emerald-50">
              <ExternalLink className="h-3 w-3 mr-1" /> Ver en Mesa de Control
            </Button>
          </div>
        </div>
      );
    }
    return null;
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
                const itemKey = `${item.type}-${item.id}`;
                const isExpanded = expandedId === itemKey;
                return (
                  <div
                    key={i}
                    className={`w-full bg-white dark:bg-slate-800 border rounded-xl transition-all overflow-hidden ${isExpanded ? 'border-emerald-400 shadow-md' : 'border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-emerald-300'}`}
                  >
                    <button
                      onClick={() => toggleExpand(itemKey)}
                      className="w-full flex items-center gap-4 p-4 text-left"
                    >
                      <div className={`p-2 rounded-lg ${cfg.color} shrink-0`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                        {item.subtitle && <p className="text-sm text-slate-400 truncate">{item.subtitle}</p>}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex flex-col items-end gap-1">
                          <Badge className={`text-xs ${cfg.color} border-0`}>{cfg.label}</Badge>
                          {item.meta && <span className="text-xs text-slate-400">{item.meta}</span>}
                          {item.date && <span className="text-xs text-slate-300">{new Date(item.date).toLocaleDateString('es-MX')}</span>}
                        </div>
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="px-4 pb-4">
                        {renderExpandedDetail(item)}
                      </div>
                    )}
                  </div>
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