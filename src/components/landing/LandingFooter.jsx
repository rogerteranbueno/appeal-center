import React from 'react';
import { Shield, MapPin, Phone, Mail, Facebook, Instagram } from 'lucide-react';

export default function LandingFooter({ onNavigate }) {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <footer className="bg-[#0F2B5B] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="mb-4">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6987d168acdcd3bbe9b8a0cf/9c53e501a_ChatGPTImage2mar202612_21_19pm.png"
                alt="Multifinanciera Makleri"
                className="h-12 w-auto object-contain"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            </div>
            <p className="text-blue-200 text-sm mb-5 italic">"Tu crédito, tu crecimiento."</p>
            <div className="flex gap-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="https://wa.me/526671415917" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-emerald-500/30 hover:bg-emerald-500/50 rounded-lg flex items-center justify-center transition-colors">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wide mb-4 text-emerald-400">Servicios</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              {['Crédito Nuevo', 'Compra de Deuda', 'Renovación'].map(s => (
                <li key={s}><button onClick={() => scrollTo('servicios')} className="hover:text-white transition-colors">{s}</button></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm uppercase tracking-wide mb-4 text-emerald-400">Empresa</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              <li><button onClick={() => scrollTo('nosotros')} className="hover:text-white transition-colors">Nosotros</button></li>
              <li><button onClick={() => scrollTo('asesores')} className="hover:text-white transition-colors">Trabaja con nosotros</button></li>
              <li><button onClick={() => onNavigate('sistema')} className="hover:text-white transition-colors">🔐 Acceso al Sistema</button></li>
              <li><a href="#" className="hover:text-white transition-colors">Aviso de Privacidad</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wide mb-4 text-emerald-400">Contacto</h4>
            <ul className="space-y-3 text-sm text-blue-200">
              <li className="flex gap-2">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Blvd. Francisco I. Madero 135 OTE, Col. Centro, C.P. 80000, Culiacán, Sinaloa.</span>
              </li>
              <li className="flex gap-2">
                <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
                <a href="tel:6671415917" className="hover:text-white">(667) 141 5917</a>
              </li>
              <li className="flex gap-2">
                <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                <a href="mailto:gerencia@multifinancieramakleri.com" className="hover:text-white break-all">gerencia@multifinancieramakleri.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center text-xs text-blue-300 space-y-1">
          <p>Las condiciones de crédito para cada cliente pueden variar sin previo aviso, de acuerdo a las políticas específicas de las financieras.</p>
          <p>© 2026 Multifinanciera Makleri. Todos los derechos reservados. | <a href="#" className="hover:text-white">Aviso de Privacidad</a> | CAT Promedio: Sujeto a evaluación</p>
        </div>
      </div>
    </footer>
  );
}