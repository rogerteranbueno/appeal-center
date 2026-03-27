import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/components/utils/creditUtils';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function CalendarioComisiones({ credits, clients, advisors, calcNetCommission, onMarkAsPaid }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
    setSelectedDay(null);
  };

  // Agrupar créditos por día (usando authorized_date)
  const creditsByDay = {};
  credits.forEach(credit => {
    const dateStr = credit.authorized_date || credit.start_date;
    if (!dateStr) return;
    const d = new Date(dateStr);
    if (d.getFullYear() !== viewYear || d.getMonth() !== viewMonth) return;
    const day = d.getDate();
    if (!creditsByDay[day]) creditsByDay[day] = [];
    creditsByDay[day].push(credit);
  });

  // Construir grilla
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (day) =>
    day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  const selectedCredits = selectedDay ? (creditsByDay[selectedDay] || []) : [];

  return (
    <div className="space-y-4">
      {/* Nav */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="icon" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
          {MONTHS[viewMonth]} {viewYear}
        </h2>
        <Button variant="outline" size="icon" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
      </div>

      {/* Grid headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500 pb-1 border-b">
        {DAYS.map(d => <div key={d}>{d}</div>)}
      </div>

      {/* Grid days */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} />;
          const dayCredits = creditsByDay[day] || [];
          const totalNet = dayCredits.reduce((s, c) => s + calcNetCommission(c), 0);
          const hasPendiente = dayCredits.some(c => (c.commission_status || 'Pendiente') === 'Pendiente');
          const isSelected = selectedDay === day;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(isSelected ? null : day)}
              className={`
                min-h-[72px] rounded-lg border p-1.5 text-left transition-all flex flex-col
                ${isSelected
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 shadow'
                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300 hover:bg-slate-50 dark:hover:bg-slate-700/40'}
                ${isToday(day) ? 'ring-2 ring-emerald-400' : ''}
              `}
            >
              <span className={`text-xs font-bold mb-1 ${isToday(day) ? 'text-emerald-600' : 'text-slate-600 dark:text-slate-300'}`}>
                {day}
              </span>
              {dayCredits.length > 0 && (
                <>
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 leading-tight">
                    {formatCurrency(totalNet)}
                  </span>
                  <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                    {hasPendiente && (
                      <span className="inline-block h-2 w-2 rounded-full bg-amber-400 flex-shrink-0" title="Pendiente" />
                    )}
                    {dayCredits.some(c => c.commission_status === 'Pagada') && (
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" title="Pagada" />
                    )}
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {dayCredits.length} {dayCredits.length === 1 ? 'créd.' : 'créds.'}
                    </span>
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      {selectedDay && (
        <div className="border rounded-xl p-5 bg-slate-50 dark:bg-slate-700/30 space-y-3 shadow-md transition-all animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 dark:text-white text-base">
              {selectedDay} de {MONTHS[viewMonth]} {viewYear}
              <span className="ml-2 text-sm font-normal text-slate-500">— {selectedCredits.length} comisión(es)</span>
            </h3>
            <button
              onClick={() => setSelectedDay(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg leading-none"
            >✕</button>
          </div>
          {selectedCredits.length === 0 ? (
            <p className="text-slate-400 text-sm">Sin comisiones este día</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {selectedCredits.map(credit => {
                const client = clients.find(c => c.id === credit.client_id);
                const advisor = advisors.find(a => a.id === credit.advisor_id);
                const net = calcNetCommission(credit);
                const isPagada = credit.commission_status === 'Pagada';
                return (
                  <div key={credit.id} className="bg-white dark:bg-slate-800 rounded-lg px-3 py-2.5 shadow-sm border border-slate-100 dark:border-slate-700">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <Link
                          to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}
                          className="font-semibold text-sm text-emerald-700 dark:text-emerald-400 hover:underline"
                        >
                          {client?.full_name || 'Cliente'}
                        </Link>
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-0.5 text-xs text-slate-500">
                          <span>{advisor?.name || 'Sin asesor'}</span>
                          {credit.financiera && <><span>·</span><span>{credit.financiera}</span></>}
                          {credit.product_type && <><span>·</span><span>{credit.product_type}</span></>}
                          {credit.modality && <><span>·</span><span>{credit.modality}</span></>}
                          {credit.amount && <><span>·</span><span className="font-medium text-slate-700 dark:text-slate-300">{formatCurrency(credit.amount)}</span></>}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 flex flex-col items-end gap-1">
                        <p className="font-bold text-sm text-emerald-700 dark:text-emerald-400">{formatCurrency(net)}</p>
                        <div className="flex items-center gap-1">
                          <Badge className={isPagada ? 'bg-emerald-100 text-emerald-800 text-[10px]' : 'bg-amber-100 text-amber-800 text-[10px]'}>
                            {credit.commission_status || 'Pendiente'}
                          </Badge>
                          {!isPagada && onMarkAsPaid && (
                            <button
                              onClick={() => onMarkAsPaid(credit)}
                              className="flex items-center gap-0.5 text-[10px] text-emerald-700 hover:text-emerald-900 font-medium border border-emerald-300 rounded px-1.5 py-0.5 hover:bg-emerald-50 transition-colors"
                            >
                              <CheckCircle className="h-3 w-3" />
                              Pagada
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-2 border-t mt-1">
                <span className="text-xs text-slate-500">
                  {selectedCredits.filter(c => c.commission_status === 'Pagada').length} pagadas · {selectedCredits.filter(c => (c.commission_status || 'Pendiente') === 'Pendiente').length} pendientes
                </span>
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  Total neto: {formatCurrency(selectedCredits.reduce((s, c) => s + calcNetCommission(c), 0))}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}