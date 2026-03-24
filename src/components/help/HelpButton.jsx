import React, { useState, useEffect } from 'react';
import { HelpCircle, X, BookOpen, Lightbulb, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import FeedbackForm from './FeedbackForm';

function FeatureItem({ feature }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-200 dark:border-slate-600 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors text-left"
      >
        <span className="font-medium text-sm text-slate-800 dark:text-slate-200">{feature.name}</span>
        {open ? <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />}
      </button>
      {open && (
        <div className="px-3 pb-3 bg-slate-50 dark:bg-slate-700/50 space-y-1.5">
          <p className="text-sm text-slate-600 dark:text-slate-300">{feature.description}</p>
          {feature.tip && (
            <div className="flex gap-1.5 items-start mt-2">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 dark:text-amber-400">{feature.tip}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function HelpButton({ pageName }) {
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => {});
  }, []);

  const { data: helpData } = useQuery({
    queryKey: ['pageHelp', pageName],
    queryFn: async () => {
      const results = await base44.entities.PageHelp.filter({ page_name: pageName });
      return results[0] || null;
    },
    enabled: !!pageName && open,
  });

  // Badge: contar feedbacks pendientes para esta página (solo admins/todos)
  const { data: pendingFeedbacks = [] } = useQuery({
    queryKey: ['feedbacks_pending_count'],
    queryFn: () => base44.entities.Feedback.filter({ status: 'Pendiente' }),
    refetchInterval: 60000,
  });

  const pendingCount = pendingFeedbacks.length;

  if (!pageName) return null;

  return (
    <>
      {/* Floating Help Button */}
      <button
        onClick={() => setOpen(true)}
        className="relative bg-emerald-700 hover:bg-emerald-600 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg transition-all hover:scale-110"
        title="Ayuda y sugerencias"
      >
        <HelpCircle className="h-6 w-6" />
        {pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center leading-none">
            {pendingCount > 99 ? '99+' : pendingCount}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Side Panel */}
      <div className={`
        fixed top-0 right-0 h-full w-full max-w-sm bg-white dark:bg-slate-800 shadow-2xl z-50
        flex flex-col transition-transform duration-300
        ${open ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Header */}
        <div className="bg-emerald-700 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            <div>
              <p className="font-semibold text-base leading-tight">
                {helpData?.title || 'Guía de la página'}
              </p>
              <p className="text-emerald-200 text-xs">{pageName}</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="hover:bg-emerald-600 rounded-lg p-1 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!helpData ? (
            <div className="text-center text-slate-400 dark:text-slate-500 py-8">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No hay guía disponible para esta página aún.</p>
            </div>
          ) : (
            <>
              {/* Para qué sirve */}
              <section>
                <h3 className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wide">¿Para qué sirve?</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{helpData.description}</p>
              </section>

              {/* Cómo aprovecharla */}
              {helpData.how_to_use && (
                <section>
                  <h3 className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wide">¿Cómo aprovecharla?</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{helpData.how_to_use}</p>
                </section>
              )}

              {/* Funciones */}
              {helpData.features?.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wide">Funciones disponibles</h3>
                  <div className="space-y-2">
                    {helpData.features.map((f, i) => (
                      <FeatureItem key={i} feature={f} />
                    ))}
                  </div>
                </section>
              )}

              {/* Tips rápidos */}
              {helpData.tips?.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wide flex items-center gap-1">
                    <Zap className="h-3 w-3" /> Tips rápidos
                  </h3>
                  <ul className="space-y-2">
                    {helpData.tips.map((tip, i) => (
                      <li key={i} className="flex gap-2 items-start">
                        <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="text-sm text-slate-600 dark:text-slate-300">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}

          {/* Feedback siempre visible */}
          <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <FeedbackForm pageName={pageName} user={currentUser} />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-700 shrink-0">
          <p className="text-xs text-slate-400 dark:text-slate-500 text-center">Portal Makleri • Guía de uso</p>
        </div>
      </div>
    </>
  );
}