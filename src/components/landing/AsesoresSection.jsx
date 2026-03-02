import React, { useState } from 'react';
import { Users, Home, Crown, CheckCircle } from 'lucide-react';

const MODALIDADES = [
  {
    icon: Users,
    title: 'Asesor Externo',
    subtitle: 'Flexibilidad total',
    color: 'emerald',
    beneficios: [
      'Ingresa ventas sin ser empleado formal',
      'Perfila a tus clientes en 13 financieras',
      'Comisión pagada el mismo día (montos < $100,000)',
      'Sin metas ni horarios forzosos',
      'Apoyo y asesorías constantes',
    ],
  },
  {
    icon: Home,
    title: 'Asesor Interno',
    subtitle: 'Home office + crecimiento',
    color: 'blue',
    beneficios: [
      'Modalidad home office + prospección',
      'Mínimo de venta mensual requerido',
      'Bono semanal por resultados',
      'Bono mensual por alcance de meta',
      'Uniforme incluido',
    ],
    featured: true,
  },
  {
    icon: Crown,
    title: 'Coordinador',
    subtitle: 'Liderazgo e ingresos ilimitados',
    color: 'purple',
    beneficios: [
      'Forma tu propio equipo de asesores',
      'Reporta ventas semanales',
      'Gana comisiones por todo el equipo',
      'Crecimiento ilimitado',
      'Respaldo y capacitación constante',
    ],
  },
];

const COLORS = {
  emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-600 text-white border-blue-600',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
};

export default function AsesoresSection() {
  const [form, setForm] = useState({ nombre: '', celular: '', ciudad: '', modalidad: '', experiencia: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="asesores" className="py-20 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Únete al equipo</p>
          <h2 className="text-4xl font-bold text-[#0F2B5B]">Trabaja con nosotros</h2>
          <p className="text-slate-500 mt-3 max-w-xl mx-auto">Trabaja desde cualquier parte del país, sin horarios forzosos, y gana atractivas comisiones.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {MODALIDADES.map((m, i) => (
            <div
              key={i}
              className={`rounded-2xl border-2 p-8 transition-all hover:shadow-xl ${COLORS[m.color]} ${m.featured ? 'scale-105 shadow-xl' : ''}`}
            >
              {m.featured && (
                <span className="block text-center text-xs font-bold uppercase tracking-wide mb-4 bg-white/20 text-white rounded-full px-3 py-1 w-fit mx-auto">Más popular</span>
              )}
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${m.featured ? 'bg-white/20' : 'bg-white'}`}>
                  <m.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{m.title}</h3>
                  <p className={`text-sm ${m.featured ? 'text-blue-100' : 'text-slate-500'}`}>{m.subtitle}</p>
                </div>
              </div>
              <ul className="space-y-3">
                {m.beneficios.map((b, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Formulario de postulación */}
        <div className="max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold text-[#0F2B5B] text-center mb-8">Únete a nuestro equipo</h3>
          {submitted ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-lg">
              <CheckCircle className="h-14 w-14 text-emerald-500 mx-auto mb-4" />
              <h4 className="text-xl font-bold text-[#0F2B5B] mb-2">¡Postulación enviada! 🎉</h4>
              <p className="text-slate-500">Un coordinador te contactará en breve para darte más detalles.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-lg space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre completo *</label>
                  <input required type="text" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Tu nombre" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Celular *</label>
                  <input required type="tel" value={form.celular} onChange={e => setForm({...form, celular: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="6671234567" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Ciudad / Estado *</label>
                  <input required type="text" value={form.ciudad} onChange={e => setForm({...form, ciudad: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Culiacán, Sinaloa" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Modalidad de interés *</label>
                  <select required value={form.modalidad} onChange={e => setForm({...form, modalidad: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">Seleccionar...</option>
                    <option>Asesor Externo</option>
                    <option>Asesor Interno</option>
                    <option>Coordinador</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Experiencia laboral</label>
                <textarea value={form.experiencia} onChange={e => setForm({...form, experiencia: e.target.value})} rows={3} className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" placeholder="Cuéntanos tu experiencia en ventas o finanzas..." />
              </div>
              <button type="submit" className="w-full bg-[#0F2B5B] hover:bg-[#1a3d7c] text-white font-bold py-3.5 rounded-xl transition-colors">
                Quiero postularme →
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}