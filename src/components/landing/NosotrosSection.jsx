import React from 'react';
import { Heart, Handshake, Shield, Eye, Users } from 'lucide-react';

const VALORES = [
  { icon: Heart, title: 'Honestidad', desc: 'Actuamos con integridad y transparencia en cada operación.' },
  { icon: Handshake, title: 'Compromiso', desc: 'Cumplimos lo que prometemos a clientes y colaboradores.' },
  { icon: Shield, title: 'Responsabilidad', desc: 'Asumimos con seriedad cada trámite que nos confían.' },
  { icon: Eye, title: 'Transparencia', desc: 'Comunicamos de forma clara y sin letra chica.' },
  { icon: Users, title: 'Trabajo en equipo', desc: 'Crecemos juntos como familia Makleri.' },
];

export default function NosotrosSection() {
  return (
    <section id="nosotros" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">
          {/* Story */}
          <div>
            <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Nuestra historia</p>
            <h2 className="text-4xl font-bold text-[#0F2B5B] mb-6">Nacidos de la experiencia, impulsados por el servicio</h2>
            <div className="space-y-4 text-slate-600 leading-relaxed">
              <p>
                Desde el comienzo en 2017, trabajamos cada día de manera íntegra y transparente en busca de fortalecer un prestigio que nos distinga como una empresa respetable, honrada y de gran credibilidad.
              </p>
              <p>
                <strong className="text-[#0F2B5B]">Multifinanciera Makleri</strong> nació del sueño de una mujer por emprender un negocio que se mantuviera vigente y próspero. Esmeralda Alfaro, con su experiencia liderando equipos de asesores, se percató de las dificultades para encontrar opciones de crédito para cada cliente.
              </p>
              <p>
                Partiendo de esa premisa, montó una pequeña oficina con sus ahorros en Culiacán, Sinaloa, iniciando con una única opción de crédito. Hoy, distribuimos los productos de más de 11 financieras con presencia nacional.
              </p>
            </div>
          </div>
          {/* Image */}
          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&q=80"
                alt="Equipo Makleri"
                className="w-full h-80 object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-emerald-600 text-white rounded-2xl px-6 py-4 shadow-xl">
              <p className="text-3xl font-bold">2017</p>
              <p className="text-emerald-200 text-sm">Año de fundación</p>
            </div>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-[#0F2B5B] text-white rounded-2xl p-8">
            <h3 className="text-xl font-bold mb-3">Nuestra Misión</h3>
            <p className="text-blue-100 leading-relaxed">
              Brindar un servicio cálido y oportuno que garantice más créditos autorizados, para impulsar el crecimiento personal de nuestros clientes y colaboradores.
            </p>
          </div>
          <div className="bg-emerald-600 text-white rounded-2xl p-8">
            <h3 className="text-xl font-bold mb-3">Nuestra Visión</h3>
            <p className="text-emerald-100 leading-relaxed">
              Posicionar a Multifinanciera Makleri como el distribuidor de su tipo con mayor prestigio, calidad y excelencia del país, ofertando el catálogo financiero más amplio.
            </p>
          </div>
        </div>

        {/* Values */}
        <div className="text-center mb-10">
          <h3 className="text-3xl font-bold text-[#0F2B5B]">Nuestros valores</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {VALORES.map((v, i) => (
            <div key={i} className="text-center bg-[#F8FAFC] rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <v.icon className="h-6 w-6 text-emerald-600" />
              </div>
              <h4 className="font-bold text-[#0F2B5B] mb-1">{v.title}</h4>
              <p className="text-xs text-slate-500">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}