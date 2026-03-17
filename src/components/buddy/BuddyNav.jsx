import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Globe, Menu, X } from 'lucide-react';

const T = {
  es: { demo: 'Ver Demo', cta: 'Agendar Demo', features: 'Características', pricing: 'Precios' },
  en: { demo: 'See Demo', cta: 'Book a Demo', features: 'Features', pricing: 'Pricing' },
};

export default function BuddyNav({ lang, setLang, onDemoClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const tx = T[lang];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100' : 'bg-transparent'}`}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-sm">B</span>
          </div>
          <div>
            <span className={`font-bold text-lg ${scrolled ? 'text-slate-900' : 'text-white'}`}>Buddy</span>
            <span className={`text-xs ml-1 ${scrolled ? 'text-slate-400' : 'text-emerald-300'}`}>Financial Ops</span>
          </div>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <button
            onClick={onDemoClick}
            className={`text-sm font-medium transition-colors ${scrolled ? 'text-slate-600 hover:text-emerald-600' : 'text-white/80 hover:text-white'}`}
          >
            {tx.features}
          </button>
          <button
            onClick={onDemoClick}
            className={`text-sm font-medium transition-colors ${scrolled ? 'text-slate-600 hover:text-emerald-600' : 'text-white/80 hover:text-white'}`}
          >
            {tx.demo}
          </button>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            className={`flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-lg transition-colors ${scrolled ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span className="font-medium">{lang === 'es' ? 'EN' : 'ES'}</span>
          </button>
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm hidden sm:flex"
          >
            {tx.cta}
          </Button>
          <button
            className={`md:hidden p-1.5 rounded-lg ${scrolled ? 'text-slate-600' : 'text-white'}`}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3">
          <button onClick={onDemoClick} className="block w-full text-left text-sm text-slate-700 py-2">{tx.features}</button>
          <button onClick={onDemoClick} className="block w-full text-left text-sm text-slate-700 py-2">{tx.demo}</button>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white">{tx.cta}</Button>
        </div>
      )}
    </nav>
  );
}