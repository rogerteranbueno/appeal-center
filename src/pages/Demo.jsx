import React from 'react';
import { createPageUrl } from '@/utils';
import { ArrowRight, Users, CreditCard, BarChart3, CheckCircle, Shield, Bell, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Demo() {
  const features = [
    { icon: Users, title: 'Gestión de Clientes', desc: 'Captura y organiza clientes con datos completos: RFC, CURP, banco, convenio, ingresos y clasificación.' },
    { icon: CreditCard, title: 'Mesa de Control', desc: 'Seguimiento en tiempo real de trámites de crédito: desde iniciado hasta autorizado, con checklist de guía, pantallazo y CFDI.' },
    { icon: BarChart3, title: 'Reportes y Comisiones', desc: 'Dashboard de ventas mensuales, top asesores, y control de comisiones pendientes de pago.' },
    { icon: CheckCircle, title: 'Tareas y Recordatorios', desc: 'Asigna tareas a tu equipo, establece prioridades y recibe alertas de vencimientos.' },
    { icon: Shield, title: 'Roles y Permisos', desc: 'Define exactamente qué puede ver y hacer cada miembro del equipo: asesores, coordinadores, mesa de control.' },
    { icon: Bell, title: 'CRM y Oportunidades', desc: 'Detecta automáticamente clientes con potencial de renovación, lleva historial de comunicaciones y puntúa leads.' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-800 flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div>
          <span className="text-white font-bold text-xl">Portal</span>
          <span className="text-emerald-400 font-bold text-xl ml-1">Makleri</span>
        </div>
        <div className="flex items-center gap-3">
          <a href={createPageUrl('DemoPortal')}>
            <Button className="bg-emerald-500 hover:bg-emerald-400 text-white">
              Ver Demo en Vivo
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </a>
          <a href="/login">
            <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent">
              <LogIn className="h-4 w-4 mr-2" />
              Acceder al sistema
            </Button>
          </a>
        </div>
      </header>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 rounded-full px-4 py-1.5 text-emerald-300 text-sm mb-8">
          ✦ Demo interactiva — sin registro requerido
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white max-w-3xl leading-tight mb-6">
          El portal operativo para tu empresa de crédito
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mb-10">
          Administra clientes, trámites, asesores y comisiones desde un solo lugar. Diseñado para financieras y brokers de crédito que quieren operar con orden y visibilidad total.
        </p>
        <a href={createPageUrl('DemoPortal')}>
          <Button size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-white text-base px-8 py-6 h-auto">
            Explorar demo con datos reales de ejemplo
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </a>
        <p className="text-slate-500 text-sm mt-4">Datos ficticios precargados · Todas las funciones activas</p>
      </div>

      {/* Features */}
      <div className="px-6 pb-16 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/8 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <f.icon className="h-5 w-5 text-emerald-400" />
                </div>
                <h3 className="font-semibold text-white text-sm">{f.title}</h3>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}