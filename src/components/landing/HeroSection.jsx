import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

function CountUp({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = Date.now();
        const tick = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(elapsed / duration, 1);
          setCount(Math.floor(progress * end));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function HeroSection() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="hero" className="relative min-h-screen flex flex-col bg-gradient-to-br from-[#0F2B5B] via-[#1a3d7c] to-[#0d4f3c] overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-emerald-500/10" />
        <div className="absolute top-1/3 -left-20 w-64 h-64 rounded-full bg-blue-400/10" />
        <div className="absolute bottom-20 right-1/4 w-48 h-48 rounded-full bg-amber-400/10" />
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-center gap-12 pt-24 pb-16">
        {/* Text Content */}
        <div className="flex-1 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-sm font-medium px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Este 2026 te ayudamos a lograr tus metas
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
            Crédito vía nómina para{' '}
            <span className="text-emerald-400">empleados de gobierno</span>,{' '}
            jubilados y pensionados
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-xl">
            De <strong className="text-white">$3,000 a $500,000 MXN</strong>. Autorización en 24 horas. Sin aval ni garantías.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <button
              onClick={() => scrollTo('cotizacion')}
              className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all hover:scale-105"
            >
              Quiero mi cotización
            </button>
            <button
              onClick={() => scrollTo('como-funciona')}
              className="border-2 border-white/50 text-white hover:bg-white hover:text-[#0F2B5B] font-semibold text-lg px-8 py-4 rounded-xl transition-all"
            >
              Ver cómo funciona
            </button>
          </div>
          <p className="text-blue-200 text-sm mt-4">✅ Trámite 100% gratuito · ✅ Sin buró perfecto</p>
        </div>

        {/* Image */}
        <div className="flex-1 flex justify-center">
          <div className="relative">
            <div className="w-72 h-72 lg:w-96 lg:h-96 rounded-3xl overflow-hidden shadow-2xl shadow-black/30">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80"
                alt="Asesora financiera profesional"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-xl px-5 py-3">
              <p className="text-xs text-slate-500">Crédito autorizado</p>
              <p className="text-2xl font-bold text-emerald-600">$150,000</p>
              <p className="text-xs text-slate-400">en 24 horas ⚡</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="bg-white/10 backdrop-blur-sm border-t border-white/20">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { value: 250, suffix: '+', label: 'Asesores Nacionales' },
              { value: 11, suffix: '+', label: 'Financieras Aliadas' },
              { value: 26, suffix: '+', label: 'Convenios de Gobierno' },
              { value: 100, suffix: '%', label: 'Clientes Satisfechos' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-bold text-emerald-400">
                  <CountUp end={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-blue-100 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => scrollTo('servicios')}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 hover:text-white transition-colors animate-bounce"
      >
        <ChevronDown className="h-8 w-8" />
      </button>
    </section>
  );
}