import React from 'react';
import { CreditCard, RefreshCw, ArrowLeftRight, CheckCircle, XCircle, Zap, Smartphone, Building } from 'lucide-react';

const SERVICIOS = [
  {
    icon: CreditCard,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    title: 'Crédito Nuevo',
    description: 'Préstamo con descuento vía nómina o domiciliado, ajustado a tu capacidad de pago. Desde $3,000 hasta $500,000 MXN.',
    badge: 'Más solicitado',
  },
  {
    icon: ArrowLeftRight,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    title: 'Compra de Deuda',
    description: 'Liquida tus préstamos con otras financieras y recibe efectivo extra con una tasa más baja. Consolida y ahorra.',
  },
  {
    icon: RefreshCw,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    title: 'Renovación',
    description: 'Liquida tu deuda actual y recibe una nueva cantidad a favor con la misma casa financiera. Sigue creciendo.',
  },
];

const BENEFICIOS = [
  { icon: CheckCircle, text: 'Accesibles en Buró de Crédito' },
  { icon: XCircle, text: 'Sin aval ni garantías' },
  { icon: CreditCard, text: '0% comisión por apertura (95% de financieras)' },
  { icon: Zap, text: 'Autorización en 24 horas' },
  { icon: Smartphone, text: 'Trámite 100% digital y gratuito' },
  { icon: Building, text: '+26 convenios con instituciones de gobierno' },
];

export default function ServiciosSection() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      {/* Servicios */}
      <section id="servicios" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Lo que ofrecemos</p>
            <h2 className="text-4xl font-bold text-[#0F2B5B]">Nuestros Servicios</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">Soluciones financieras diseñadas para empleados de gobierno, jubilados y pensionados de todo México.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SERVICIOS.map((s, i) => (
              <div key={i} className="relative border border-slate-100 rounded-2xl p-8 hover:shadow-xl transition-shadow group">
                {s.badge && (
                  <span className="absolute -top-3 right-6 bg-amber-400 text-white text-xs font-bold px-3 py-1 rounded-full">{s.badge}</span>
                )}
                <div className={`w-14 h-14 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center mb-5`}>
                  <s.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-[#0F2B5B] mb-3">{s.title}</h3>
                <p className="text-slate-500 leading-relaxed mb-6">{s.description}</p>
                <button
                  onClick={() => scrollTo('cotizacion')}
                  className="text-emerald-600 font-semibold text-sm hover:text-emerald-700 flex items-center gap-1"
                >
                  Solicitar ahora →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Ventajas exclusivas</p>
            <h2 className="text-4xl font-bold text-[#0F2B5B]">¿Por qué elegir Multifinanciera Makleri?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BENEFICIOS.map((b, i) => (
              <div key={i} className="flex items-start gap-4 bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                  <b.icon className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="text-slate-700 font-medium">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}