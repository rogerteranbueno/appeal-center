import React from 'react';
import { ClipboardList, Phone, FileText, Banknote } from 'lucide-react';

const PASOS = [
  { icon: ClipboardList, num: '01', title: 'Solicita tu cotización', desc: 'Llena el formulario en línea con tus datos básicos. Es gratuito y sin compromiso.' },
  { icon: Phone, num: '02', title: 'Te contactamos en minutos', desc: 'Un asesor te llama o escribe vía WhatsApp para darte una propuesta personalizada.' },
  { icon: FileText, num: '03', title: 'Envía 2 documentos', desc: 'Solo necesitas tu INE/IFE vigente y un comprobante de domicilio. Nada más.' },
  { icon: Banknote, num: '04', title: '¡Recibe tu dinero!', desc: 'Autorización en 24 horas. El depósito llega directo a tu cuenta bancaria.' },
];

export default function ComoFuncionaSection() {
  return (
    <section id="como-funciona" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-emerald-600 font-semibold text-sm uppercase tracking-wide mb-2">Simple y rápido</p>
          <h2 className="text-4xl font-bold text-[#0F2B5B]">Tu crédito en 4 simples pasos</h2>
          <p className="text-slate-500 mt-3">Sin filas, sin papeleos complicados, sin salir de casa.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Connecting line on desktop */}
          <div className="hidden lg:block absolute top-12 left-[calc(12.5%+24px)] right-[calc(12.5%+24px)] h-0.5 bg-emerald-100 z-0" />
          {PASOS.map((paso, i) => (
            <div key={i} className="relative z-10 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-[#0F2B5B] to-[#1a3d7c] rounded-2xl flex items-center justify-center mb-5 shadow-lg">
                <paso.icon className="h-8 w-8 text-white" />
              </div>
              <span className="text-emerald-500 font-bold text-xs uppercase tracking-wide mb-2">{paso.num}</span>
              <h3 className="text-lg font-bold text-[#0F2B5B] mb-2">{paso.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{paso.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}