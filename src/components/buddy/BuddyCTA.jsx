import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, MessageCircle, CheckCircle } from 'lucide-react';

const T = {
  es: {
    tag: 'Listo para transformar tu operación?',
    h2: 'Construimos esto para ti.',
    sub: 'Con la experiencia que tenemos construyendo plataformas financieras, podemos crear una solución a la medida de tu empresa: banco, aseguradora, fintech o broker. Agenda una llamada y te mostramos cómo.',
    cta1: 'Agendar Demo Gratuita',
    cta2: 'Escribir por WhatsApp',
    points: [
      'Implementación en menos de 2 semanas',
      'Datos migrados desde Excel o tu sistema actual',
      'Soporte dedicado en español',
      'Personalización de roles y flujos de trabajo',
    ],
    footer: '© 2025 Buddy · Bank, Credit & Insurance Platform',
  },
  en: {
    tag: 'Ready to transform your operations?',
    h2: 'We built this for you.',
    sub: 'With our experience building financial platforms, we can create a custom solution for your business: bank, insurer, fintech, or broker. Book a call and we\'ll show you how.',
    cta1: 'Book a Free Demo',
    cta2: 'Message on WhatsApp',
    points: [
      'Implementation in less than 2 weeks',
      'Data migrated from Excel or your current system',
      'Dedicated English & Spanish support',
      'Custom roles and workflow configuration',
    ],
    footer: '© 2025 Buddy · Bank, Credit & Insurance Platform',
  },
};

export default function BuddyCTA({ lang }) {
  const tx = T[lang];
  return (
    <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 py-24 px-4 relative overflow-hidden">
      {/* Subtle grid */}
      <div className="absolute inset-0 opacity-[0.05]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)', backgroundSize: '32px 32px' }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-64 bg-emerald-500/10 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <span className="inline-block bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
          {tx.tag}
        </span>
        <h2 className="text-4xl sm:text-5xl font-black text-white mb-6 leading-tight">{tx.h2}</h2>
        <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">{tx.sub}</p>

        {/* Points */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto mb-12">
          {tx.points.map((p, i) => (
            <div key={i} className="flex items-center gap-2.5 text-left">
              <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span className="text-slate-300 text-sm">{p}</span>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-8 h-14 text-base shadow-xl shadow-emerald-900/60 w-full sm:w-auto"
          >
            {tx.cta1}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/25 text-white hover:bg-white/10 bg-transparent px-8 h-14 text-base w-full sm:w-auto"
          >
            <MessageCircle className="h-5 w-5 mr-2" />
            {tx.cta2}
          </Button>
        </div>

        <p className="text-slate-600 text-xs mt-16">{tx.footer}</p>
      </div>
    </section>
  );
}