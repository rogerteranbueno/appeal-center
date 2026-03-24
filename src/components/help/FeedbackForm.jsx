import React, { useState } from 'react';
import { MessageSquarePlus, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';

export default function FeedbackForm({ pageName, user }) {
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!comment.trim()) return;
    setSaving(true);
    await base44.entities.Feedback.create({
      page_name: pageName,
      comment: comment.trim(),
      user_email: user?.email || 'desconocido',
      user_name: user?.full_name || user?.email || 'Desconocido',
      status: 'Pendiente',
    });
    setSaving(false);
    setSent(true);
    setComment('');
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <section>
      <h3 className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wide flex items-center gap-1">
        <MessageSquarePlus className="h-3.5 w-3.5 text-emerald-500" />
        Sugerir mejora para esta guía
      </h3>
      <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg p-3 space-y-2">
        <p className="text-xs text-emerald-700 dark:text-emerald-300">
          ¿Qué información te gustaría ver aquí? Tu sugerencia ayuda a mejorar las guías.
        </p>
        {sent ? (
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 py-2">
            <CheckCircle className="h-4 w-4" />
            <span className="text-sm font-medium">¡Gracias! Tu sugerencia fue registrada.</span>
          </div>
        ) : (
          <>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ej: Me gustaría ver cómo exportar reportes, cómo funciona el filtro de fechas..."
              className="text-sm min-h-[80px] resize-none bg-white dark:bg-slate-800"
            />
            <Button
              size="sm"
              disabled={!comment.trim() || saving}
              onClick={handleSubmit}
              className="bg-emerald-600 hover:bg-emerald-700 w-full"
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {saving ? 'Enviando...' : 'Enviar sugerencia'}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}