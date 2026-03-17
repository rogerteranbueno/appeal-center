import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowDown, ArrowRight, CheckCircle, Zap, TrendingUp, Shield, Users } from 'lucide-react';

const T = {
  es: {
    badge: 'Bank · Credit · Insurance Buddy',
    h1a: 'El Sistema Operativo para',
    h1b: 'Asesores Financieros',
    sub: 'Gestiona clientes, da seguimiento a créditos, automatiza comisiones y cierra más ventas — en una sola plataforma diseñada para brokers e instituciones financieras.',
    cta1: 'Explorar Demo en Vivo',
    cta2: 'Agendar Demo Gratuita',
    trust: 'Datos de muestra precargados · 100% interactivo · Sin registro',
    features: ['Gestión de clientes VIP', 'Mesa de control en tiempo real', 'Comisiones automáticas'],
    stats: [
      { value: '500+', label: 'Asesores' },
      { value: '$2B+', label: 'Colocados' },
      { value: '15+', label: 'Instituciones' },
      { value: '99.9%', label: 'Disponibilidad' },
    ],
  },
  en: {
    badge: 'Bank · Credit · Insurance Buddy',
    h1a: 'The Operating System for',
    h1b: 'Financial Advisors',
    sub: 'Manage clients, track loans, automate commissions, and close more deals — all in one platform built for brokers and financial institutions.',
    cta1: 'Explore Live Demo',
    cta2: 'Book a Free Demo',
    trust: 'Pre-loaded sample data · 100% interactive · No sign-up needed',
    features: ['VIP client management', 'Real-time control desk', 'Automated commissions'],
    stats: [
      { value: '500+', label: 'Advisors' },
      { value: '$2B+', label: 'Placed' },
      { value: '15+', label: 'Institutions' },
      { value: '99.9%', label: 'Uptime' },
    ],
  },
};

export default function BuddyHero({ lang, onDemoClick }) {
  const tx = T[lang];

  return (
    <section className="relative min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 flex flex-col items-center justify-center px-4 pt-24 pb-20 overflow-hidden">
      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)', backgroundSize: '36px 36px' }}
      />

      {/* Glow blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 text-center max-w-4xl mx-auto w-full">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-5 py-2 text-emerald-300 text-sm font-medium mb-8 backdrop-blur-sm">
          <Zap className="h-3.5 w-3.5 flex-shrink-0" />
          {tx.badge}
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-[1.05] mb-6 tracking-tight">
          {tx.h1a}
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
            {tx.h1b}
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-slate-300 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          {tx.sub}
        </p>

        {/* Feature checks */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-10">
          {tx.features.map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-emerald-300 text-sm">
              <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
          <Button
            size="lg"
            onClick={onDemoClick}
            className="bg-emerald-500 hover:bg-emerald-400 text-white text-base px-8 h-14 font-bold shadow-xl shadow-emerald-900/60 w-full sm:w-auto"
          >
            {tx.cta1}
            <ArrowDown className="h-5 w-5 ml-2" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-white/25 text-white hover:bg-white/10 bg-transparent text-base px-8 h-14 w-full sm:w-auto"
          >
            {tx.cta2}
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </div>

        <p className="text-slate-500 text-xs mt-3">{tx.trust}</p>
      </div>

      {/* Stats row */}
      <div className="relative z-10 mt-16 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto w-full px-4">
        {tx.stats.map((s, i) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center backdrop-blur-sm hover:bg-white/8 transition-colors">
            <p className="text-2xl sm:text-3xl font-black text-white">{s.value}</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Floating cards decoration */}
      <div className="absolute right-4 top-1/3 hidden lg:block opacity-60">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 text-white text-xs w-44 shadow-xl">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-semibold">+23% este mes</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full"><div className="h-1.5 bg-emerald-400 rounded-full w-3/4" /></div>
        </div>
      </div>
      <div className="absolute left-4 bottom-1/3 hidden lg:block opacity-60">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 text-white text-xs w-44 shadow-xl">
          <div className="flex items-center gap-2 mb-1">
            <Users className="h-3.5 w-3.5 text-blue-400" />
            <span className="font-semibold">Lead caliente 🔥</span>
          </div>
          <p className="text-slate-400">Score: 92 / 100</p>
        </div>
      </div>
      <div className="absolute left-8 top-1/3 hidden xl:block opacity-50">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3 text-white text-xs w-40 shadow-xl">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="h-3.5 w-3.5 text-purple-400" />
            <span className="font-semibold">Comisión cobrada</span>
          </div>
          <p className="text-emerald-400 font-bold">$8,500 MXN</p>
        </div>
      </div>
    </section>
  );
}