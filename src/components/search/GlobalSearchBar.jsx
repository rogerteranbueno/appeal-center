import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Users, CreditCard, UserCog, CheckSquare, TrendingUp } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const ENTITY_ICONS = {
  client: { icon: Users, color: 'text-blue-500', label: 'Cliente' },
  credit: { icon: CreditCard, color: 'text-emerald-500', label: 'Crédito' },
  advisor: { icon: UserCog, color: 'text-purple-500', label: 'Asesor' },
  task: { icon: CheckSquare, color: 'text-amber-500', label: 'Tarea' },
  opportunity: { icon: TrendingUp, color: 'text-rose-500', label: 'Oportunidad' },
};

export default function GlobalSearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    const timeout = setTimeout(() => doSearch(query), 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const doSearch = async (q) => {
    setLoading(true);
    const lq = q.toLowerCase();
    try {
      const [clients, advisors, tasks, opportunities] = await Promise.all([
        base44.entities.Client.list(),
        base44.entities.Advisor.list(),
        base44.entities.Task.list(),
        base44.entities.Opportunity.list(),
      ]);

      const matched = [];

      clients.filter(c => c.full_name?.toLowerCase().includes(lq) || c.phone?.includes(lq) || c.rfc?.toLowerCase().includes(lq))
        .slice(0, 3).forEach(c => matched.push({ type: 'client', id: c.id, title: c.full_name, subtitle: c.phone || c.rfc || '', data: c }));

      advisors.filter(a => a.name?.toLowerCase().includes(lq) || a.email?.toLowerCase().includes(lq))
        .slice(0, 2).forEach(a => matched.push({ type: 'advisor', id: a.id, title: a.name, subtitle: a.email || a.location || '', data: a }));

      tasks.filter(t => t.title?.toLowerCase().includes(lq) || t.description?.toLowerCase().includes(lq))
        .slice(0, 2).forEach(t => matched.push({ type: 'task', id: t.id, title: t.title, subtitle: t.status || '', data: t }));

      opportunities.filter(o => o.name?.toLowerCase().includes(lq))
        .slice(0, 2).forEach(o => matched.push({ type: 'opportunity', id: o.id, title: o.name, subtitle: o.stage || '', data: o }));

      setResults(matched);
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (item) => {
    setOpen(false);
    setQuery('');
    if (item.type === 'client') navigate(createPageUrl(`ClientDetail?id=${item.id}`));
    else if (item.type === 'advisor') navigate(createPageUrl('Advisors'));
    else if (item.type === 'task') navigate(createPageUrl('Tasks'));
    else if (item.type === 'opportunity') navigate(createPageUrl('Opportunities'));
  };

  const goToSearchPage = () => {
    if (query.trim()) {
      navigate(createPageUrl(`GlobalSearch?q=${encodeURIComponent(query)}`));
      setOpen(false);
      setQuery('');
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 rounded-lg px-3 py-1.5">
        <Search className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && goToSearchPage()}
          placeholder="Buscar clientes, créditos..."
          className="bg-transparent text-sm outline-none w-full text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
        />
        {query && (
          <button onClick={() => { setQuery(''); setOpen(false); }}>
            <X className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
          {loading && <p className="text-xs text-slate-400 px-4 py-3">Buscando...</p>}
          {!loading && results.length === 0 && (
            <p className="text-xs text-slate-400 px-4 py-3">Sin resultados</p>
          )}
          {!loading && results.map((item, i) => {
            const meta = ENTITY_ICONS[item.type];
            const Icon = meta.icon;
            return (
              <button
                key={i}
                onClick={() => handleSelect(item)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 text-left transition-colors"
              >
                <Icon className={`h-4 w-4 shrink-0 ${meta.color}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                  <p className="text-xs text-slate-400 truncate">{meta.label} {item.subtitle ? `· ${item.subtitle}` : ''}</p>
                </div>
              </button>
            );
          })}
          {results.length > 0 && (
            <button
              onClick={goToSearchPage}
              className="w-full text-xs text-emerald-600 dark:text-emerald-400 px-4 py-2.5 border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-left font-medium"
            >
              Ver todos los resultados para "{query}" →
            </button>
          )}
        </div>
      )}
    </div>
  );
}