import React from 'react';
import { Users, CreditCard, DollarSign, Flame, CheckSquare, TrendingUp, Shield, BarChart3 } from 'lucide-react';

const T = {
  es: {
    tag: 'Todo lo que necesitas',
    h2: 'Una plataforma, todo el flujo de trabajo',
    sub: 'Desde la captación del prospecto hasta el pago de comisiones — todo conectado y automatizado.',
    features: [
      { icon: Users, color: 'bg-blue-50 text-blue-600 border-blue-100', title: 'Gestión de Clientes', desc: 'Expediente completo con datos financieros, RFC, convenio, historial de créditos y clasificación VIP / Regular / Nuevo.' },
      { icon: CreditCard, color: 'bg-emerald-50 text-emerald-600 border-emerald-100', title: 'Mesa de Control', desc: 'Seguimiento en tiempo real de cada trámite: Iniciado → En Proceso → Enviado → Autorizado. Checklist de documentos integrado.' },
      { icon: DollarSign, color: 'bg-purple-50 text-purple-600 border-purple-100', title: 'Comisiones Automáticas', desc: 'Calcula y rastrea comisiones por crédito autorizado. Control de pagados vs. pendientes en un solo lugar.' },
      { icon: Flame, color: 'bg-red-50 text-red-600 border-red-100', title: 'Scoring de Leads', desc: 'Puntaje automático 0-100 basado en ingresos, interacciones y comportamiento. Prioriza donde más vale.' },
      { icon: CheckSquare, color: 'bg-amber-50 text-amber-600 border-amber-100', title: 'Tareas del Equipo', desc: 'Asigna actividades a asesores, establece prioridades (Urgente/Alta/Media/Baja) y recibe alertas de vencimiento.' },
      { icon: TrendingUp, color: 'bg-pink-50 text-pink-600 border-pink-100', title: 'CRM & Oportunidades', desc: 'Pipeline visual de oportunidades, historial de comunicaciones y seguimiento de renovaciones y segundos créditos.' },
      { icon: BarChart3, color: 'bg-cyan-50 text-cyan-600 border-cyan-100', title: 'Reportes & Dashboard', desc: 'Métricas clave en tiempo real: producción mensual, top asesores, créditos en proceso y monto total colocado.' },
      { icon: Shield, color: 'bg-slate-50 text-slate-600 border-slate-200', title: 'Roles & Permisos', desc: 'Define exactamente qué puede ver y hacer cada miembro del equipo: asesores, coordinadores, mesa de control.' },
    ],
  },
  en: {
    tag: 'Everything you need',
    h2: 'One platform, the entire workflow',
    sub: 'From prospect capture to commission payment — all connected and automated.',
    features: [
      { icon: Users, color: 'bg-blue-50 text-blue-600 border-blue-100', title: 'Client Management', desc: 'Complete profiles with financial data, tax ID, employer agreements, credit history, and VIP / Regular / New classification.' },
      { icon: CreditCard, color: 'bg-emerald-50 text-emerald-600 border-emerald-100', title: 'Control Desk', desc: 'Real-time tracking of each application: Started → In Process → Submitted → Authorized. Integrated document checklist.' },
      { icon: DollarSign, color: 'bg-purple-50 text-purple-600 border-purple-100', title: 'Automatic Commissions', desc: 'Calculate and track commissions per authorized credit. Control paid vs. pending in one view.' },
      { icon: Flame, color: 'bg-red-50 text-red-600 border-red-100', title: 'Lead Scoring', desc: 'Automatic 0-100 score based on income, interactions, and behavior. Prioritize your efforts where they matter most.' },
      { icon: CheckSquare, color: 'bg-amber-50 text-amber-600 border-amber-100', title: 'Team Tasks', desc: 'Assign activities to advisors, set priorities (Urgent/High/Medium/Low), and receive deadline alerts.' },
      { icon: TrendingUp, color: 'bg-pink-50 text-pink-600 border-pink-100', title: 'CRM & Opportunities', desc: 'Visual opportunity pipeline, communication history, and renewal & second credit follow-up tracking.' },
      { icon: BarChart3, color: 'bg-cyan-50 text-cyan-600 border-cyan-100', title: 'Reports & Dashboard', desc: 'Key metrics in real time: monthly production, top advisors, credits in process, and total placed amount.' },
      { icon: Shield, color: 'bg-slate-50 text-slate-600 border-slate-200', title: 'Roles & Permissions', desc: 'Define exactly what each team member can see and do: advisors, coordinators, control desk.' },
    ],
  },
};

export default function BuddyFeatures({ lang }) {
  const tx = T[lang];
  return (
    <section className="py-24 px-4 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block bg-emerald-100 text-emerald-700 text-sm font-bold px-4 py-1.5 rounded-full mb-5">
            {tx.tag}
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-5 leading-tight">{tx.h2}</h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">{tx.sub}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tx.features.map((f, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-slate-200 hover:shadow-lg transition-all duration-200 group"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 border ${f.color} group-hover:scale-110 transition-transform`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-2">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}