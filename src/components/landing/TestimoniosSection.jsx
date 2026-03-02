import React from 'react';
import { Star } from 'lucide-react';

const TESTIMONIOS = [
  {
    name: 'Elvia R.',
    location: 'Sinaloa — Jubilada ISSSTE',
    quote: 'El proceso de trámite es muy rápido y le dan al cliente la atención que se merece. Muchas gracias. Muy buen servicio.',
    img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&q=80',
  },
  {
    name: 'Roberto M.',
    location: 'CDMX — Pensionado IMSS',
    quote: 'Son una empresa seria y responsable, muy buen servicio y atención. Me ayudaron cuando más lo necesitaba.',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
  },
  {
    name: 'Lucía P.',
    location: 'Jalisco — Maestra activa SEP',
    quote: 'Cuentan con una gran variedad de convenios. Me consiguieron la mejor tasa que encontré. Los recomiendo ampliamente.',
    img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
  },
];

export default function TestimoniosSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Testimonios</p>
          <h2 className="text-4xl font-bold text-[#0F2B5B]">Lo que dicen nuestros clientes</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIOS.map((t, i) => (
            <div key={i} className="bg-[#F8FAFC] rounded-2xl p-7 border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
              </div>
              <p className="text-slate-600 italic leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <img src={t.img} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p className="font-bold text-[#0F2B5B]">{t.name}</p>
                  <p className="text-sm text-slate-500">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}