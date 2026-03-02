import React, { useState, useEffect } from 'react';
import { Shield, Menu, X } from 'lucide-react';

export default function LandingNav({ onNavigate, currentSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { label: 'Inicio', id: 'hero' },
    { label: 'Servicios', id: 'servicios' },
    { label: '¿Cómo funciona?', id: 'como-funciona' },
    { label: 'Asesores', id: 'asesores' },
    { label: 'Nosotros', id: 'nosotros' },
    { label: 'Contacto', id: 'contacto' },
  ];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={() => scrollTo('hero')}>
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6987d168acdcd3bbe9b8a0cf/9c53e501a_ChatGPTImage2mar202612_21_19pm.png"
              alt="Multifinanciera Makleri"
              className={`h-10 w-auto object-contain transition-all ${!scrolled ? 'brightness-0 invert' : ''}`}
              style={!scrolled ? { filter: 'brightness(0) invert(1)' } : {}}
            />
          </div>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-6">
            {links.map(link => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className={`text-sm font-medium transition-colors hover:text-emerald-500 ${scrolled ? 'text-slate-600' : 'text-white/90'}`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => onNavigate('sistema')}
              className={`text-sm font-medium px-3 py-1.5 rounded-lg border transition-colors ${scrolled ? 'border-slate-300 text-slate-600 hover:border-slate-400' : 'border-white/50 text-white hover:border-white'}`}
            >
              Acceso al Sistema
            </button>
            <button
              onClick={() => scrollTo('cotizacion')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Solicitar crédito
            </button>
            <button
              onClick={() => scrollTo('asesores')}
              className={`text-sm font-medium px-4 py-2 rounded-lg border-2 transition-colors ${scrolled ? 'border-[#0F2B5B] text-[#0F2B5B] hover:bg-[#0F2B5B] hover:text-white' : 'border-white text-white hover:bg-white hover:text-[#0F2B5B]'}`}
            >
              Soy asesor
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`lg:hidden ${scrolled ? 'text-slate-700' : 'text-white'}`}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white shadow-xl border-t border-slate-100 px-4 py-4 space-y-3">
          {links.map(link => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="block w-full text-left text-slate-700 font-medium py-2 hover:text-emerald-600"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              onClick={() => { onNavigate('sistema'); setMenuOpen(false); }}
              className="block w-full text-center border border-slate-300 text-slate-700 font-medium py-2 rounded-lg"
            >
              🔐 Acceso al Sistema
            </button>
            <button
              onClick={() => { scrollTo('cotizacion'); setMenuOpen(false); }}
              className="block w-full text-center bg-emerald-600 text-white font-medium py-2.5 rounded-lg"
            >
              Solicitar crédito
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}