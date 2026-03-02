import React, { useState } from 'react';
import { formatCurrency } from '@/components/utils/creditUtils';

const TASAS = { Activo: 0.22, Jubilado: 0.26, Pensionado: 0.28 };

export default function CalculadoraSection() {
  const [monto, setMonto] = useState(50000);
  const [plazo, setPlazo] = useState(24);
  const [tipo, setTipo] = useState('Activo');

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const tasa = TASAS[tipo] / 12;
  const pagoMensual = monto * (tasa * Math.pow(1 + tasa, plazo)) / (Math.pow(1 + tasa, plazo) - 1);

  return (
    <section className="py-20 bg-[#F8FAFC]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Calculadora</p>
          <h2 className="text-4xl font-bold text-[#0F2B5B]">Simula tu crédito</h2>
          <p className="text-slate-500 mt-3">Estima tu pago mensual de forma inmediata.</p>
        </div>
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Controls */}
            <div className="p-8 space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">Monto del crédito</label>
                  <span className="text-emerald-600 font-bold text-lg">{formatCurrency(monto)}</span>
                </div>
                <input
                  type="range"
                  min={3000}
                  max={500000}
                  step={1000}
                  value={monto}
                  onChange={e => setMonto(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>$3,000</span>
                  <span>$500,000</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Plazo</label>
                <div className="grid grid-cols-5 gap-2">
                  {[12, 24, 36, 48, 60].map(p => (
                    <button
                      key={p}
                      onClick={() => setPlazo(p)}
                      className={`py-2 rounded-lg text-sm font-medium transition-all ${plazo === p ? 'bg-[#0F2B5B] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {p}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tipo de empleado</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Activo', 'Jubilado', 'Pensionado'].map(t => (
                    <button
                      key={t}
                      onClick={() => setTipo(t)}
                      className={`py-2 rounded-lg text-sm font-medium transition-all ${tipo === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="bg-gradient-to-br from-[#0F2B5B] to-[#1a3d7c] p-8 flex flex-col justify-between">
              <div className="space-y-5">
                <h3 className="text-white font-bold text-xl mb-6">Tu estimación</h3>
                {[
                  { label: 'Monto solicitado', value: formatCurrency(monto) },
                  { label: 'Plazo', value: `${plazo} meses` },
                  { label: 'Tipo de empleado', value: tipo },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-3 border-b border-white/10">
                    <span className="text-blue-200 text-sm">{item.label}</span>
                    <span className="text-white font-semibold">{item.value}</span>
                  </div>
                ))}
                <div className="bg-emerald-500/20 rounded-2xl p-5 text-center mt-4">
                  <p className="text-emerald-300 text-sm mb-1">Pago mensual estimado</p>
                  <p className="text-white text-4xl font-bold">{formatCurrency(pagoMensual)}</p>
                  <p className="text-emerald-300 text-xs mt-1">/ mes</p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                <button
                  onClick={() => scrollTo('cotizacion')}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-[#0F2B5B] font-bold py-3 rounded-xl transition-colors"
                >
                  Solicitar este crédito
                </button>
                <p className="text-blue-300 text-xs text-center">
                  * Cálculo estimado. El monto y tasa final se definen al momento de la cotización personalizada.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}