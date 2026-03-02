import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';

export default function CotizacionSection() {
  const [form, setForm] = useState({ nombre: '', celular: '', tipo: '', sector: '', motivo: '', monto: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1000);
  };

  return (
    <section id="cotizacion" className="py-20 bg-gradient-to-br from-[#0F2B5B] to-[#0d4f3c]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold text-white">Solicita tu cotización gratuita</h2>
          <p className="text-blue-200 mt-3 text-lg">Te contactamos en menos de 24 horas vía WhatsApp o llamada</p>
        </div>
        {submitted ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-[#0F2B5B] mb-2">¡Listo! Te contactaremos muy pronto 🎉</h3>
            <p className="text-slate-500">Revisa tu WhatsApp o teléfono. Un asesor se comunicará contigo en breve.</p>
            <button onClick={() => setSubmitted(false)} className="mt-6 text-emerald-600 font-medium hover:underline">Enviar otra solicitud</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 shadow-2xl space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre completo *</label>
                <input
                  required
                  type="text"
                  value={form.nombre}
                  onChange={e => setForm({...form, nombre: e.target.value})}
                  placeholder="Ej. María González"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Celular (10 dígitos) *</label>
                <input
                  required
                  type="tel"
                  pattern="[0-9]{10}"
                  value={form.celular}
                  onChange={e => setForm({...form, celular: e.target.value})}
                  placeholder="6671234567"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tipo de empleado *</label>
                <select required value={form.tipo} onChange={e => setForm({...form, tipo: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Seleccionar...</option>
                  <option>Activo</option>
                  <option>Jubilado</option>
                  <option>Pensionado</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Sector *</label>
                <select required value={form.sector} onChange={e => setForm({...form, sector: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Seleccionar...</option>
                  <option>Educación / SEP</option>
                  <option>ISSSTE</option>
                  <option>IMSS</option>
                  <option>Ejército / Sedena</option>
                  <option>Municipal</option>
                  <option>Estatal</option>
                  <option>Federal</option>
                  <option>Otro</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Motivo de contacto *</label>
                <select required value={form.motivo} onChange={e => setForm({...form, motivo: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Seleccionar...</option>
                  <option>Crédito nuevo</option>
                  <option>Compra de deuda</option>
                  <option>Renovación</option>
                  <option>Información general</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Monto aproximado deseado</label>
                <input
                  type="number"
                  min="3000"
                  max="500000"
                  value={form.monto}
                  onChange={e => setForm({...form, monto: e.target.value})}
                  placeholder="Ej. 50000"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-400 hover:bg-amber-300 disabled:opacity-70 text-[#0F2B5B] font-bold text-lg py-4 rounded-xl transition-all hover:scale-[1.02] shadow-lg mt-2"
            >
              {loading ? 'Enviando...' : 'Quiero mi cotización →'}
            </button>
            <p className="text-center text-xs text-slate-400">Al enviar aceptas nuestro Aviso de Privacidad. Trámite 100% gratuito y sin compromiso.</p>
          </form>
        )}
      </div>
    </section>
  );
}