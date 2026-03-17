import React, { useState } from 'react';
import { DEMO_CLIENTS, DEMO_ADVISORS, DEMO_CREDITS, DEMO_TASKS, DEMO_COMMUNICATIONS, DEMO_OPPORTUNITIES, formatCurrency, formatDate } from '@/components/demo/demoData';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  BarChart3, Users, ClipboardList, TrendingUp, DollarSign, Flame, UserCog,
  CheckSquare, Star, CheckCircle, Clock, Target, Phone, Lightbulb, ChevronRight, ChevronLeft
} from 'lucide-react';

const CHART_DATA = [
  { m: 'Ene', v: 280 }, { m: 'Feb', v: 350 }, { m: 'Mar', v: 420 },
  { m: 'Abr', v: 310 }, { m: 'May', v: 510 }, { m: 'Jun', v: 480 },
  { m: 'Jul', v: 590 }, { m: 'Ago', v: 620 }, { m: 'Sep', v: 540 },
  { m: 'Oct', v: 710 }, { m: 'Nov', v: 680 }, { m: 'Dic', v: 750 },
];

const STATUS_COLORS = {
  'Autorizado': 'bg-emerald-100 text-emerald-800',
  'En Proceso': 'bg-blue-100 text-blue-800',
  'En espera de saldos': 'bg-amber-100 text-amber-800',
  'Iniciado': 'bg-slate-100 text-slate-700',
  'Cancelado': 'bg-red-100 text-red-700',
};
const TEMP_COLORS = { 'Caliente': 'bg-red-100 text-red-800', 'Tibio': 'bg-amber-100 text-amber-800', 'Frío': 'bg-blue-100 text-blue-800' };
const PRIORITY_COLORS = { 'Urgente': 'bg-red-100 text-red-800', 'Alta': 'bg-orange-100 text-orange-800', 'Media': 'bg-amber-100 text-amber-800', 'Baja': 'bg-slate-100 text-slate-600' };
const TASK_STATUS = { 'Por hacer': 'bg-slate-100 text-slate-700', 'En progreso': 'bg-blue-100 text-blue-800', 'En revisión': 'bg-amber-100 text-amber-800', 'Completada': 'bg-emerald-100 text-emerald-800', 'Cancelada': 'bg-red-100 text-red-700' };

const TABS = ['dashboard', 'clients', 'mesa', 'crm', 'comisiones', 'scoring', 'advisors'];

const T = {
  es: {
    tag: 'Demo en vivo',
    h2: 'Explóralo tú mismo',
    sub: 'Datos de la industria precargados. Navega por cada módulo y descubre cómo funciona.',
    guide: 'Guía interactiva',
    prev: 'Anterior', next: 'Siguiente',
    tabs: {
      dashboard: { icon: BarChart3, label: 'Panel', tip: 'Vista general del negocio en tiempo real: monto colocado, créditos activos, top asesores y gráfica de producción anual.' },
      clients: { icon: Users, label: 'Clientes', tip: 'Cada cliente tiene expediente completo: datos financieros, clasificación (VIP/Regular/Nuevo), etapa en el pipeline y temperatura del lead calculada automáticamente.' },
      mesa: { icon: ClipboardList, label: 'Mesa de Control', tip: 'El corazón operativo. Cada trámite tiene checklist de documentos (Guía, Pantallazo, CFDI) y avanza por estados hasta ser Autorizado.' },
      crm: { icon: TrendingUp, label: 'CRM', tip: 'Registra cada llamada, WhatsApp o email. El sistema detecta clientes con potencial de renovación y los agrega al pipeline automáticamente.' },
      comisiones: { icon: DollarSign, label: 'Comisiones', tip: 'Por cada crédito autorizado se genera automáticamente la comisión del asesor. Controla cuáles están pendientes y cuáles ya se pagaron.' },
      scoring: { icon: Flame, label: 'Scoring', tip: 'Puntaje 0-100 automático por cliente. Caliente ≥70 = prioridad máxima de contacto. Tibio 40-69. Frío <40 = nutrición con contenido.' },
      advisors: { icon: UserCog, label: 'Asesores', tip: 'Directorio del equipo clasificado por desempeño mensual: Oro (top), Plata (medio), Bronce (en desarrollo). Coordinadores ven a su equipo completo.' },
    },
  },
  en: {
    tag: 'Live demo',
    h2: 'Explore it yourself',
    sub: 'Pre-loaded industry data. Navigate each module and discover how it works.',
    guide: 'Interactive guide',
    prev: 'Previous', next: 'Next',
    tabs: {
      dashboard: { icon: BarChart3, label: 'Dashboard', tip: 'Real-time business overview: placed amount, active loans, top advisors, and annual production chart.' },
      clients: { icon: Users, label: 'Clients', tip: 'Each client has a complete profile: financial data, classification (VIP/Regular/New), pipeline stage, and automatically calculated lead temperature.' },
      mesa: { icon: ClipboardList, label: 'Control Desk', tip: 'The operational heart. Each application has a document checklist (Guide, Screenshot, CFDI) and advances through statuses until Authorized.' },
      crm: { icon: TrendingUp, label: 'CRM', tip: 'Log every call, WhatsApp, or email. The system automatically detects clients with renewal potential and adds them to the pipeline.' },
      comisiones: { icon: DollarSign, label: 'Commissions', tip: 'For each authorized credit, the advisor\'s commission is automatically generated. Control which are pending and which have been paid.' },
      scoring: { icon: Flame, label: 'Scoring', tip: 'Automatic 0-100 score per client. Hot ≥70 = top priority contact. Warm 40-69. Cold <40 = nurture with content.' },
      advisors: { icon: UserCog, label: 'Advisors', tip: 'Team directory classified by monthly performance: Gold (top), Silver (mid), Bronze (developing). Coordinators see their full team.' },
    },
  },
};

function TipBanner({ tip }) {
  return (
    <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
      <Lightbulb className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-emerald-800 leading-relaxed">{tip}</p>
    </div>
  );
}

function DashboardTab({ lang }) {
  const authorized = DEMO_CREDITS.filter(c => c.status === 'Autorizado');
  const inProcess = DEMO_CREDITS.filter(c => c.status !== 'Cancelado' && c.status !== 'Autorizado');
  const totalSales = authorized.reduce((s, c) => s + c.amount, 0);
  const isEs = lang === 'es';
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isEs ? 'Clientes' : 'Clients', value: DEMO_CLIENTS.length, color: 'border-l-blue-500', text: 'text-blue-600' },
          { label: isEs ? 'Autorizados' : 'Authorized', value: authorized.length, color: 'border-l-emerald-500', text: 'text-emerald-600' },
          { label: isEs ? 'En Proceso' : 'In Process', value: inProcess.length, color: 'border-l-amber-500', text: 'text-amber-600' },
          { label: isEs ? 'Colocado' : 'Placed', value: formatCurrency(totalSales), color: 'border-l-purple-500', text: 'text-purple-600', sm: true },
        ].map((c, i) => (
          <Card key={i} className={`border-0 shadow-sm border-l-4 ${c.color}`}>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 mb-1">{c.label}</p>
              <p className={`font-black ${c.sm ? 'text-lg' : 'text-3xl'} ${c.text}`}>{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            {isEs ? 'Producción mensual (miles MXN)' : 'Monthly production (thousands MXN)'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={CHART_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="m" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={v => `$${v}K`} />
              <Tooltip formatter={v => [`$${v}K`, isEs ? 'Ventas' : 'Sales']} />
              <Line type="monotone" dataKey="v" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <Star className="h-4 w-4 text-amber-500" />
              {isEs ? 'Top Asesores' : 'Top Advisors'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {DEMO_ADVISORS.map((adv, i) => {
                const total = DEMO_CREDITS.filter(c => c.advisor_id === adv.id && c.status === 'Autorizado').reduce((s, c) => s + c.amount, 0);
                return (
                  <div key={adv.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${i === 0 ? 'bg-amber-400 text-white' : i === 1 ? 'bg-slate-300 text-slate-700' : 'bg-slate-200 text-slate-600'}`}>{i + 1}</span>
                      <span className="text-sm font-medium">{adv.name}</span>
                      <Badge className={adv.classification === 'Oro' ? 'bg-amber-100 text-amber-800' : adv.classification === 'Plata' ? 'bg-slate-100 text-slate-700' : 'bg-orange-100 text-orange-800'} variant="outline">{adv.classification}</Badge>
                    </div>
                    <span className="text-sm font-bold text-emerald-600">{formatCurrency(total)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-700">
              <Clock className="h-4 w-4 text-blue-500" />
              {isEs ? 'Trámites pendientes' : 'Pending applications'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {DEMO_CREDITS.filter(c => c.status !== 'Autorizado' && c.status !== 'Cancelado').map(credit => {
                const client = DEMO_CLIENTS.find(c => c.id === credit.client_id);
                return (
                  <div key={credit.id} className="flex items-center justify-between p-2.5 border rounded-xl hover:bg-slate-50">
                    <div>
                      <p className="text-sm font-medium">{client?.full_name}</p>
                      <p className="text-xs text-slate-500">{formatCurrency(credit.amount)} · {credit.financiera}</p>
                    </div>
                    <Badge className={STATUS_COLORS[credit.status]}>{credit.status}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ClientsTab({ lang }) {
  const isEs = lang === 'es';
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {[isEs ? 'Nombre' : 'Name', isEs ? 'Teléfono' : 'Phone', isEs ? 'Convenio' : 'Agreement', isEs ? 'Ingreso' : 'Income', isEs ? 'Clasificación' : 'Class', 'Pipeline', 'Lead'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {DEMO_CLIENTS.map(client => (
              <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-slate-900">{client.full_name}</td>
                <td className="px-4 py-3 text-slate-600">{client.phone}</td>
                <td className="px-4 py-3 text-slate-600">{client.convenio || '—'}</td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(client.income)}</td>
                <td className="px-4 py-3">
                  <Badge className={client.classification === 'VIP' ? 'bg-purple-100 text-purple-800' : client.classification === 'Nuevo' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'}>
                    {client.classification}
                  </Badge>
                </td>
                <td className="px-4 py-3"><Badge variant="outline">{client.pipeline_stage}</Badge></td>
                <td className="px-4 py-3"><Badge className={TEMP_COLORS[client.lead_temperature]}>{client.lead_temperature}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MesaTab({ lang }) {
  const isEs = lang === 'es';
  const headers = isEs
    ? ['Cliente', 'Producto', 'Monto', 'Financiera', 'Guía', 'Pant.', 'CFDI', 'Estado']
    : ['Client', 'Product', 'Amount', 'Institution', 'Guide', 'Scrnsht', 'CFDI', 'Status'];
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>{headers.map(h => <th key={h} className="text-left px-3 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {DEMO_CREDITS.filter(c => c.status !== 'Cancelado').map(credit => {
            const client = DEMO_CLIENTS.find(c => c.id === credit.client_id);
            return (
              <tr key={credit.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-3 py-3 font-semibold">{client?.full_name}</td>
                <td className="px-3 py-3"><Badge variant="outline">{credit.product_type}</Badge></td>
                <td className="px-3 py-3 font-bold text-slate-800">{formatCurrency(credit.amount)}</td>
                <td className="px-3 py-3 text-slate-600">{credit.financiera}</td>
                {[credit.guia, credit.pantallazo, credit.cfdi].map((v, i) => (
                  <td key={i} className="px-3 py-3 text-center">
                    {v ? <CheckCircle className="h-4 w-4 text-emerald-500 mx-auto" /> : <div className="h-4 w-4 rounded border-2 border-slate-200 mx-auto" />}
                  </td>
                ))}
                <td className="px-3 py-3"><Badge className={STATUS_COLORS[credit.status]}>{credit.status}</Badge></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CRMTab({ lang }) {
  const isEs = lang === 'es';
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm">
          <Phone className="h-4 w-4 text-blue-500" />
          {isEs ? 'Comunicaciones Recientes' : 'Recent Communications'}
        </h3>
        <div className="space-y-3">
          {DEMO_COMMUNICATIONS.map(comm => {
            const client = DEMO_CLIENTS.find(c => c.id === comm.client_id);
            return (
              <div key={comm.id} className="p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-semibold text-sm">{comm.subject}</p>
                  <Badge variant="outline" className="text-xs ml-2 flex-shrink-0">{comm.type}</Badge>
                </div>
                <p className="text-xs text-slate-500">{client?.full_name} · {comm.outcome} · {formatDate(comm.created_date)}</p>
                {comm.next_action && <p className="text-xs text-emerald-600 mt-1 font-medium">→ {comm.next_action}</p>}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm">
          <Target className="h-4 w-4 text-purple-500" />
          {isEs ? 'Pipeline de Oportunidades' : 'Opportunity Pipeline'}
        </h3>
        <div className="space-y-3">
          {DEMO_OPPORTUNITIES.map(opp => {
            const client = DEMO_CLIENTS.find(c => c.id === opp.client_id);
            return (
              <div key={opp.id} className="p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-semibold text-sm">{opp.name}</p>
                  <span className="text-sm font-black text-emerald-600 flex-shrink-0 ml-2">{formatCurrency(opp.value)}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">{opp.stage}</Badge>
                  <span className="text-xs text-slate-500">{opp.probability}% {isEs ? 'prob.' : 'prob.'}</span>
                  <span className="text-xs text-slate-400">{formatDate(opp.expected_close_date)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ComisionesTab({ lang }) {
  const isEs = lang === 'es';
  const pending = DEMO_CREDITS.filter(c => c.status === 'Autorizado' && c.commission_status === 'Pendiente');
  const headers = isEs
    ? ['Cliente', 'Asesor', 'Monto', 'Financiera', 'Docs', 'Comisión']
    : ['Client', 'Advisor', 'Amount', 'Institution', 'Docs', 'Commission'];
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>{headers.map(h => <th key={h} className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {pending.map(credit => {
            const client = DEMO_CLIENTS.find(c => c.id === credit.client_id);
            const advisor = DEMO_ADVISORS.find(a => a.id === credit.advisor_id);
            return (
              <tr key={credit.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold">{client?.full_name}</td>
                <td className="px-4 py-3 text-slate-600">{advisor?.name}</td>
                <td className="px-4 py-3 font-black text-emerald-700">{formatCurrency(credit.amount)}</td>
                <td className="px-4 py-3 text-slate-600">{credit.financiera}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {[credit.guia, credit.pantallazo, credit.cfdi].map((v, i) => (
                      <span key={i} className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${v ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-500'}`}>{v ? '✓' : '✗'}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3"><Badge className="bg-amber-100 text-amber-800">{isEs ? 'Pendiente' : 'Pending'}</Badge></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ScoringTab({ lang }) {
  const isEs = lang === 'es';
  const hot = DEMO_CLIENTS.filter(c => c.lead_temperature === 'Caliente');
  const warm = DEMO_CLIENTS.filter(c => c.lead_temperature === 'Tibio');
  const cold = DEMO_CLIENTS.filter(c => c.lead_temperature === 'Frío');
  const groups = [
    { key: 'hot', label: isEs ? 'Caliente 🔥' : 'Hot 🔥', list: hot, color: 'border-red-400 bg-red-50', text: 'text-red-700', desc: isEs ? 'Prioridad máxima' : 'Top priority' },
    { key: 'warm', label: isEs ? 'Tibio 🌡️' : 'Warm 🌡️', list: warm, color: 'border-amber-400 bg-amber-50', text: 'text-amber-700', desc: isEs ? 'Seguimiento activo' : 'Active follow-up' },
    { key: 'cold', label: isEs ? 'Frío ❄️' : 'Cold ❄️', list: cold, color: 'border-blue-400 bg-blue-50', text: 'text-blue-700', desc: isEs ? 'Nutrir con contenido' : 'Nurture with content' },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {groups.map(g => (
          <Card key={g.key} className={`border-l-4 ${g.color} shadow-none border`}>
            <CardContent className="p-4">
              <p className={`text-2xl font-black ${g.text}`}>{g.list.length}</p>
              <p className="font-semibold text-sm">{g.label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{g.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="space-y-3">
        {DEMO_CLIENTS.sort((a, b) => b.lead_score - a.lead_score).map(client => (
          <div key={client.id} className="flex items-center justify-between p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50">
            <div>
              <p className="font-semibold text-sm">{client.full_name}</p>
              <p className="text-xs text-slate-500">{client.phone} · {formatCurrency(client.income)}/{isEs ? 'mes' : 'mo'}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xl font-black text-slate-800">{client.lead_score}</p>
                <p className="text-xs text-slate-400">/ 100</p>
              </div>
              <Badge className={TEMP_COLORS[client.lead_temperature]}>{client.lead_temperature}</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdvisorsTab({ lang }) {
  const isEs = lang === 'es';
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {DEMO_ADVISORS.map(adv => {
        const credits = DEMO_CREDITS.filter(c => c.advisor_id === adv.id && c.status === 'Autorizado');
        const total = credits.reduce((s, c) => s + c.amount, 0);
        return (
          <Card key={adv.id} className="border border-slate-200 shadow-none hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-bold text-slate-900">{adv.name}</p>
                    {adv.is_coordinator && <Badge className="bg-purple-100 text-purple-700 text-xs">{isEs ? 'Coordinador' : 'Coordinator'}</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">{adv.location} · {adv.email}</p>
                </div>
                <Badge className={adv.classification === 'Oro' ? 'bg-amber-100 text-amber-800' : adv.classification === 'Plata' ? 'bg-slate-100 text-slate-700' : 'bg-orange-100 text-orange-800'}>
                  {adv.classification}
                </Badge>
              </div>
              <div className="flex gap-6">
                <div>
                  <p className="text-xs text-slate-400">{isEs ? 'Créditos' : 'Credits'}</p>
                  <p className="font-black text-slate-800 text-lg">{credits.length}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">{isEs ? 'Total colocado' : 'Total placed'}</p>
                  <p className="font-black text-emerald-600 text-lg">{formatCurrency(total)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function TasksTab({ lang }) {
  const isEs = lang === 'es';
  return (
    <div className="space-y-3">
      {DEMO_TASKS.map(task => {
        const client = DEMO_CLIENTS.find(c => c.id === task.client_id);
        return (
          <Card key={task.id} className="border border-slate-200 shadow-none hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="font-bold text-slate-900">{task.title}</p>
                    <Badge className={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
                    <Badge className={TASK_STATUS[task.status]}>{task.status}</Badge>
                  </div>
                  <p className="text-sm text-slate-500 mb-2">{task.description}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                    <span>👤 {task.assigned_to}</span>
                    {client && <span>🧑 {client.full_name}</span>}
                    <span>📅 {isEs ? 'Límite' : 'Due'}: {formatDate(task.due_date)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default function BuddyDemoSection({ lang }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const tx = T[lang];
  const tabKeys = Object.keys(tx.tabs);
  const currentIdx = tabKeys.indexOf(activeTab);
  const currentTabData = tx.tabs[activeTab];

  const goNext = () => {
    const next = tabKeys[(currentIdx + 1) % tabKeys.length];
    setActiveTab(next);
  };
  const goPrev = () => {
    const prev = tabKeys[(currentIdx - 1 + tabKeys.length) % tabKeys.length];
    setActiveTab(prev);
  };

  const tabContent = {
    dashboard: <DashboardTab lang={lang} />,
    clients: <ClientsTab lang={lang} />,
    mesa: <MesaTab lang={lang} />,
    crm: <CRMTab lang={lang} />,
    comisiones: <ComisionesTab lang={lang} />,
    scoring: <ScoringTab lang={lang} />,
    advisors: <AdvisorsTab lang={lang} />,
    tasks: <TasksTab lang={lang} />,
  };

  return (
    <section className="py-24 px-4 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-bold px-4 py-1.5 rounded-full mb-5">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            {tx.tag}
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-4">{tx.h2}</h2>
          <p className="text-slate-500 text-lg max-w-lg mx-auto">{tx.sub}</p>
        </div>

        {/* Demo shell */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* App-like top bar */}
          <div className="bg-emerald-900 px-4 py-3 flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400 opacity-80" />
              <div className="w-3 h-3 rounded-full bg-amber-400 opacity-80" />
              <div className="w-3 h-3 rounded-full bg-emerald-400 opacity-80" />
            </div>
            <div className="flex-1 bg-emerald-800/60 rounded-md px-3 py-1 text-emerald-300 text-xs font-mono">
              app.buddyfinancial.io/demo
            </div>
            <span className="text-emerald-400 text-xs font-semibold hidden sm:block">Buddy Demo</span>
          </div>

          {/* Tabs nav */}
          <div className="bg-emerald-900 border-t border-emerald-800 overflow-x-auto">
            <div className="flex min-w-max">
              {tabKeys.map(key => {
                const tab = tx.tabs[key];
                const Icon = tab.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-all border-b-2 ${activeTab === key ? 'border-emerald-400 text-white bg-emerald-800/60' : 'border-transparent text-emerald-300 hover:text-white hover:bg-emerald-800/30'}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="p-5 sm:p-6">
            {/* Guide tip */}
            <TipBanner tip={currentTabData.tip} />
            {tabContent[activeTab]}
          </div>

          {/* Tour nav footer */}
          <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between bg-slate-50">
            <button
              onClick={goPrev}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors font-medium"
            >
              <ChevronLeft className="h-4 w-4" />
              {tx.prev}
            </button>
            <div className="flex gap-1.5">
              {tabKeys.map(k => (
                <button
                  key={k}
                  onClick={() => setActiveTab(k)}
                  className={`w-2 h-2 rounded-full transition-all ${activeTab === k ? 'bg-emerald-500 w-4' : 'bg-slate-300 hover:bg-slate-400'}`}
                />
              ))}
            </div>
            <button
              onClick={goNext}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors font-medium"
            >
              {tx.next}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}