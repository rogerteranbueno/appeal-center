import React, { useState } from 'react';
import { DEMO_CLIENTS, DEMO_ADVISORS, DEMO_CREDITS, DEMO_TASKS, DEMO_COMMUNICATIONS, DEMO_OPPORTUNITIES, formatCurrency, formatDate } from '@/components/demo/demoData';
import DemoTooltip from '@/components/demo/DemoTooltip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Users, CreditCard, DollarSign, CheckSquare, TrendingUp, ClipboardList,
  BarChart3, Eye, Flame, Phone, Mail, UserCog, Target, ChevronRight,
  AlertCircle, CheckCircle, Clock, Star
} from 'lucide-react';

const CHART_DATA = [
  { name: 'Ene', ventas: 280 }, { name: 'Feb', ventas: 350 }, { name: 'Mar', ventas: 420 },
  { name: 'Abr', ventas: 310 }, { name: 'May', ventas: 510 }, { name: 'Jun', ventas: 480 },
  { name: 'Jul', ventas: 590 }, { name: 'Ago', ventas: 620 }, { name: 'Sep', ventas: 540 },
  { name: 'Oct', ventas: 710 }, { name: 'Nov', ventas: 680 }, { name: 'Dic', ventas: 750 },
];

const STATUS_COLORS = {
  'Autorizado':         'bg-emerald-100 text-emerald-800',
  'En Proceso':         'bg-blue-100 text-blue-800',
  'En espera de saldos':'bg-amber-100 text-amber-800',
  'Iniciado':           'bg-slate-100 text-slate-700',
  'Cancelado':          'bg-red-100 text-red-700',
};

const PRIORITY_COLORS = {
  'Urgente': 'bg-red-100 text-red-800',
  'Alta':    'bg-orange-100 text-orange-800',
  'Media':   'bg-amber-100 text-amber-800',
  'Baja':    'bg-slate-100 text-slate-600',
};

const TASK_STATUS = {
  'Por hacer':   'bg-slate-100 text-slate-700',
  'En progreso': 'bg-blue-100 text-blue-800',
  'En revisión': 'bg-amber-100 text-amber-800',
  'Completada':  'bg-emerald-100 text-emerald-800',
  'Cancelada':   'bg-red-100 text-red-700',
};

const TEMP_COLORS = {
  'Caliente': 'bg-red-100 text-red-800',
  'Tibio':    'bg-amber-100 text-amber-800',
  'Frío':     'bg-blue-100 text-blue-800',
};

function DemoBanner() {
  return (
    <div className="bg-emerald-600 text-white text-sm text-center py-2 px-4 flex items-center justify-center gap-2">
      <AlertCircle className="h-4 w-4 flex-shrink-0" />
      <span><strong>Modo Demo</strong> — Esta es una vista de ejemplo con datos ficticios. Todas las funciones están activas para exploración.</span>
    </div>
  );
}

function DemoNav({ tab, setTab }) {
  const nav = [
    { id: 'dashboard', label: 'Panel', icon: BarChart3, tooltip: 'Vista general de métricas clave: ventas del mes, créditos en proceso, clientes y rankings de asesores.' },
    { id: 'clients', label: 'Clientes', icon: Users, tooltip: 'Directorio completo de clientes con datos financieros, clasificación y pipeline de ventas.' },
    { id: 'mesa', label: 'Mesa de Control', icon: ClipboardList, tooltip: 'Seguimiento detallado de cada trámite de crédito: desde la solicitud hasta la autorización.' },
    { id: 'tasks', label: 'Tareas', icon: CheckSquare, tooltip: 'Gestión de actividades del equipo con prioridades, fechas límite y asignación por asesor.' },
    { id: 'crm', label: 'CRM', icon: TrendingUp, tooltip: 'Historial de comunicaciones con clientes y pipeline de oportunidades activas.' },
    { id: 'comisiones', label: 'Comisiones', icon: DollarSign, tooltip: 'Control de pagos pendientes a asesores por créditos autorizados.' },
    { id: 'leads', label: 'Scoring', icon: Flame, tooltip: 'Puntaje automático de leads basado en ingresos, interacciones y comportamiento de pago.' },
    { id: 'advisors', label: 'Asesores', icon: UserCog, tooltip: 'Directorio de asesores con clasificación por desempeño: Oro, Plata o Bronce.' },
  ];

  return (
    <nav className="bg-emerald-900 text-white">
      <div className="flex items-center gap-1 px-4 overflow-x-auto">
        <span className="font-bold text-emerald-300 text-sm py-3 pr-4 whitespace-nowrap border-r border-emerald-700 mr-2">Portal Makleri</span>
        {nav.map(item => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            title={item.tooltip}
            className={`flex items-center gap-1.5 px-3 py-3 text-xs font-medium whitespace-nowrap transition-colors border-b-2 ${tab === item.id ? 'border-emerald-400 text-white bg-emerald-800/50' : 'border-transparent text-emerald-300 hover:text-white hover:bg-emerald-800/30'}`}
          >
            <item.icon className="h-3.5 w-3.5" />
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

function DashboardTab() {
  const authorized = DEMO_CREDITS.filter(c => c.status === 'Autorizado');
  const inProcess = DEMO_CREDITS.filter(c => c.status !== 'Cancelado' && c.status !== 'Autorizado');
  const totalSales = authorized.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Panel Operativo</h2>
        <p className="text-slate-500 text-sm mt-1">Resumen del negocio en tiempo real. Cada tarjeta muestra una métrica clave del mes en curso.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: <DemoTooltip text="Total de clientes registrados en el sistema, independientemente de su etapa en el pipeline.">Clientes registrados</DemoTooltip>, value: DEMO_CLIENTS.length, color: 'border-l-blue-500', textColor: 'text-blue-600' },
          { label: <DemoTooltip text="Créditos que ya fueron aprobados por la financiera. Estos generan comisión para el asesor.">Créditos autorizados</DemoTooltip>, value: authorized.length, color: 'border-l-emerald-500', textColor: 'text-emerald-600' },
          { label: <DemoTooltip text="Trámites activos en cualquier etapa del proceso: Iniciado, En Proceso o En espera de saldos.">Trámites en proceso</DemoTooltip>, value: inProcess.length, color: 'border-l-amber-500', textColor: 'text-amber-600' },
          { label: <DemoTooltip text="Suma total de los montos de créditos autorizados. Es el indicador principal de producción.">Monto total colocado</DemoTooltip>, value: formatCurrency(totalSales), color: 'border-l-purple-500', textColor: 'text-purple-600', small: true },
        ].map((card, i) => (
          <Card key={i} className={`border-0 shadow-sm border-l-4 ${card.color}`}>
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 mb-1">{card.label}</p>
              <p className={`font-bold ${card.small ? 'text-xl' : 'text-3xl'} ${card.textColor}`}>{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            <DemoTooltip text="Gráfica de monto colocado por mes. Permite identificar temporadas altas y tendencias de crecimiento. Valores en miles de pesos.">Producción mensual (en miles de pesos MXN)</DemoTooltip>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={CHART_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={v => `$${v}K`} />
              <Tooltip formatter={v => [`$${v}K`, 'Ventas']} />
              <Line type="monotone" dataKey="ventas" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500" />
              <DemoTooltip text="Ranking de asesores por monto colocado en el mes seleccionado. Útil para reconocimiento y comisiones variables.">Top Asesores del Mes</DemoTooltip>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {DEMO_ADVISORS.map((adv, i) => {
                const advsCredits = DEMO_CREDITS.filter(c => c.advisor_id === adv.id && c.status === 'Autorizado');
                const total = advsCredits.reduce((s, c) => s + c.amount, 0);
                return (
                  <div key={adv.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${i === 0 ? 'bg-amber-400 text-white' : i === 1 ? 'bg-slate-300 text-slate-700' : 'bg-slate-200 text-slate-600'}`}>{i + 1}</span>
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
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <DemoTooltip text="Trámites activos que requieren atención. Cada fila muestra el estado actual y si tiene los documentos completos (Guía, Pantallazo, CFDI).">Trámites pendientes</DemoTooltip>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {DEMO_CREDITS.filter(c => c.status !== 'Autorizado' && c.status !== 'Cancelado').map(credit => {
                const client = DEMO_CLIENTS.find(c => c.id === credit.client_id);
                return (
                  <div key={credit.id} className="flex items-center justify-between p-2 border rounded-lg">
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

function ClientsTab() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Clientes</h2>
        <p className="text-slate-500 text-sm mt-1">Cada cliente tiene su expediente con datos financieros, créditos asociados, documentos y comunicaciones. Desde aquí puedes buscar, filtrar y gestionar todos los prospectos y activos.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                <DemoTooltip text="Nombre completo del cliente. Al dar clic (en el sistema real) se abre su expediente detallado.">Nombre</DemoTooltip>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                <DemoTooltip text="Teléfono de contacto. Se usa para WhatsApp y llamadas desde el módulo CRM.">Teléfono</DemoTooltip>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">
                <DemoTooltip text="Convenio laboral del cliente (ISSSTE, SEP, IMSS, etc.). Determina qué financieras pueden ofrecerle crédito.">Convenio</DemoTooltip>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">
                <DemoTooltip text="Ingreso mensual neto. Base para calcular la capacidad de pago y el monto máximo de crédito.">Ingreso</DemoTooltip>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                <DemoTooltip text="VIP: cliente de alto valor con historial excelente. Regular: cliente estándar. Nuevo: sin historial previo. Blacklist: bloqueado.">Clasificación</DemoTooltip>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">
                <DemoTooltip text="Etapa actual en el proceso de venta: desde Prospecto hasta Activo con crédito vigente.">Pipeline</DemoTooltip>
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">
                <DemoTooltip text="Temperatura del lead calculada automáticamente por el sistema con base en score, interacciones y pagos. Caliente = alta probabilidad de cierre.">Lead</DemoTooltip>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {DEMO_CLIENTS.map(client => (
              <tr key={client.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{client.full_name}</td>
                <td className="px-4 py-3 text-slate-600">{client.phone}</td>
                <td className="px-4 py-3 text-slate-600 hidden md:table-cell">{client.convenio || '—'}</td>
                <td className="px-4 py-3 text-slate-600 hidden lg:table-cell">{formatCurrency(client.income)}</td>
                <td className="px-4 py-3">
                  <Badge className={client.classification === 'VIP' ? 'bg-purple-100 text-purple-800' : client.classification === 'Nuevo' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'}>
                    {client.classification}
                  </Badge>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <Badge variant="outline">{client.pipeline_stage}</Badge>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <Badge className={TEMP_COLORS[client.lead_temperature]}>{client.lead_temperature}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MesaTab() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Mesa de Control</h2>
        <p className="text-slate-500 text-sm mt-1">Centro de operaciones de créditos. Cada fila es un trámite activo. El equipo de mesa actualiza el estado, verifica documentos (Guía, Pantallazo, CFDI) y registra notas en la bitácora hasta lograr la autorización.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              {[
                ['Cliente', 'Persona a quien se le está gestionando el crédito.'],
                ['Producto', 'Nuevo: primer crédito. Compra: adquisición de cartera de otra financiera. Renovación: segunda o más vez.'],
                ['Monto', 'Monto total del crédito en pesos MXN.'],
                ['Financiera', 'Institución que aprueba y dispersa el crédito (Credito Real, Prestamas, Kondinero, etc.)'],
                ['Guía', 'Documento interno de instrucciones. Debe estar completado antes de enviar a la financiera.'],
                ['Pantallazo', 'Captura de pantalla del sistema de la financiera confirmando el ingreso del trámite.'],
                ['CFDI', 'Comprobante Fiscal Digital por Internet. Requerido para créditos de nómina.'],
                ['Estado', 'Etapa actual del trámite en el flujo de aprobación.'],
              ].map(([label, tip]) => (
                <th key={label} className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">
                  <DemoTooltip text={tip}>{label}</DemoTooltip>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {DEMO_CREDITS.filter(c => c.status !== 'Cancelado').map(credit => {
              const client = DEMO_CLIENTS.find(c => c.id === credit.client_id);
              return (
                <tr key={credit.id} className="hover:bg-slate-50">
                  <td className="px-3 py-3 font-medium">{client?.full_name}</td>
                  <td className="px-3 py-3"><Badge variant="outline">{credit.product_type}</Badge></td>
                  <td className="px-3 py-3 font-medium">{formatCurrency(credit.amount)}</td>
                  <td className="px-3 py-3 text-slate-600">{credit.financiera}</td>
                  <td className="px-3 py-3 text-center">{credit.guia ? <CheckCircle className="h-4 w-4 text-emerald-600 mx-auto" /> : <div className="h-4 w-4 rounded-sm border-2 border-slate-300 mx-auto" />}</td>
                  <td className="px-3 py-3 text-center">{credit.pantallazo ? <CheckCircle className="h-4 w-4 text-emerald-600 mx-auto" /> : <div className="h-4 w-4 rounded-sm border-2 border-slate-300 mx-auto" />}</td>
                  <td className="px-3 py-3 text-center">{credit.cfdi ? <CheckCircle className="h-4 w-4 text-emerald-600 mx-auto" /> : <div className="h-4 w-4 rounded-sm border-2 border-slate-300 mx-auto" />}</td>
                  <td className="px-3 py-3"><Badge className={STATUS_COLORS[credit.status]}>{credit.status}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TasksTab() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Tareas del Equipo</h2>
        <p className="text-slate-500 text-sm mt-1">Asigna, da seguimiento y cierra actividades. Cada tarea puede vincularse a un cliente o crédito. El sistema enviará recordatorios cuando se acerque la fecha límite.</p>
      </div>
      <div className="space-y-3">
        {DEMO_TASKS.map(task => {
          const client = DEMO_CLIENTS.find(c => c.id === task.client_id);
          return (
            <Card key={task.id} className="border border-slate-200 shadow-none">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-medium text-slate-900">{task.title}</p>
                      <Badge className={PRIORITY_COLORS[task.priority]}>
                        <DemoTooltip text="Urgente: hacer hoy. Alta: esta semana. Media: este mes. Baja: cuando haya tiempo.">{task.priority}</DemoTooltip>
                      </Badge>
                      <Badge className={TASK_STATUS[task.status]}>{task.status}</Badge>
                    </div>
                    <p className="text-sm text-slate-500 mb-2">{task.description}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span>👤 {task.assigned_to}</span>
                      {client && <span>🧑 {client.full_name}</span>}
                      <span>📅 Límite: {formatDate(task.due_date)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function CRMTab() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">CRM — Relaciones con Clientes</h2>
        <p className="text-slate-500 text-sm mt-1">Registra cada interacción con el cliente: llamadas, WhatsApp, emails, reuniones. Gestiona el pipeline de oportunidades para nunca perder un prospecto.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Phone className="h-4 w-4 text-blue-500" />
            <DemoTooltip text="Cada comunicación queda registrada con tipo, dirección (entrante/saliente), duración, resultado y la próxima acción a tomar.">Comunicaciones Recientes</DemoTooltip>
          </h3>
          <div className="space-y-3">
            {DEMO_COMMUNICATIONS.map(comm => {
              const client = DEMO_CLIENTS.find(c => c.id === comm.client_id);
              return (
                <div key={comm.id} className="p-3 border rounded-lg hover:bg-slate-50">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-medium text-sm">{comm.subject}</p>
                    <Badge variant="outline" className="text-xs ml-2 flex-shrink-0">{comm.type}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{client?.full_name} · {comm.outcome} · {formatDate(comm.created_date)}</p>
                  {comm.next_action && <p className="text-xs text-emerald-600 mt-1">→ {comm.next_action}</p>}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Target className="h-4 w-4 text-purple-500" />
            <DemoTooltip text="Oportunidades de venta en diferentes etapas. El valor y la probabilidad permiten proyectar ingresos futuros del equipo.">Pipeline de Oportunidades</DemoTooltip>
          </h3>
          <div className="space-y-3">
            {DEMO_OPPORTUNITIES.map(opp => {
              const client = DEMO_CLIENTS.find(c => c.id === opp.client_id);
              return (
                <div key={opp.id} className="p-3 border rounded-lg hover:bg-slate-50">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-medium text-sm">{opp.name}</p>
                    <span className="text-sm font-bold text-emerald-600 flex-shrink-0 ml-2">{formatCurrency(opp.value)}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">{opp.stage}</Badge>
                    <span className="text-xs text-slate-500">{opp.probability}% probabilidad</span>
                    <span className="text-xs text-slate-400">Cierre: {formatDate(opp.expected_close_date)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ComisionesTab() {
  const pending = DEMO_CREDITS.filter(c => c.status === 'Autorizado' && c.commission_status === 'Pendiente');
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Comisiones Pendientes</h2>
        <p className="text-slate-500 text-sm mt-1">Lista de créditos autorizados cuya comisión al asesor aún no ha sido pagada. Una vez liquidada, se marca como "Pagada" y sale de esta vista.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              {[
                ['Cliente', 'Titular del crédito.'],
                ['Asesor', 'Quien gestionó el trámite y recibirá la comisión.'],
                ['Monto', 'Monto del crédito. La comisión se calcula como un % de este valor según acuerdo con la financiera.'],
                ['Financiera', 'Institución que aprobó y dispersó el crédito.'],
                ['Guía/Pant/CFDI', 'Documentos requeridos para liberar la comisión. Deben estar completos los tres.'],
                ['Estado Comisión', 'Pendiente: no pagada. Pagada: ya fue liquidada al asesor.'],
              ].map(([label, tip]) => (
                <th key={label} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">
                  <DemoTooltip text={tip}>{label}</DemoTooltip>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pending.map(credit => {
              const client = DEMO_CLIENTS.find(c => c.id === credit.client_id);
              const advisor = DEMO_ADVISORS.find(a => a.id === credit.advisor_id);
              return (
                <tr key={credit.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{client?.full_name}</td>
                  <td className="px-4 py-3 text-slate-600">{advisor?.name}</td>
                  <td className="px-4 py-3 font-bold text-emerald-700">{formatCurrency(credit.amount)}</td>
                  <td className="px-4 py-3 text-slate-600">{credit.financiera}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {[credit.guia, credit.pantallazo, credit.cfdi].map((val, i) => (
                        <span key={i} className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${val ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-500'}`}>{val ? '✓' : '✗'}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className="bg-amber-100 text-amber-800">Pendiente</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LeadsTab() {
  const hot = DEMO_CLIENTS.filter(c => c.lead_temperature === 'Caliente');
  const warm = DEMO_CLIENTS.filter(c => c.lead_temperature === 'Tibio');
  const cold = DEMO_CLIENTS.filter(c => c.lead_temperature === 'Frío');

  const renderList = (list) => list.map(client => (
    <div key={client.id} className="p-3 border rounded-lg hover:bg-slate-50">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-sm">{client.full_name}</p>
          <p className="text-xs text-slate-500">{client.phone} · {formatCurrency(client.income)}/mes</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-lg font-bold text-slate-800">{client.lead_score}</p>
            <p className="text-xs text-slate-400">/ 100</p>
          </div>
          <Badge className={TEMP_COLORS[client.lead_temperature]}>{client.lead_temperature}</Badge>
        </div>
      </div>
    </div>
  ));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Scoring de Leads</h2>
        <p className="text-slate-500 text-sm mt-1">
          El sistema asigna automáticamente un puntaje de 0 a 100 a cada cliente basándose en: <strong>ingresos</strong> (mayor ingreso = más score), <strong>interacciones</strong> (más contactos = más interés), <strong>historial de crédito</strong> (ya tuvo crédito = mejor riesgo) y <strong>etapa del pipeline</strong>. Caliente ≥ 70, Tibio 40-69, Frío &lt; 40.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {[
          { label: 'Caliente 🔥', count: hot.length, color: 'border-red-400 bg-red-50', textColor: 'text-red-700', desc: 'Prioridad máxima de contacto' },
          { label: 'Tibio 🌡️', count: warm.length, color: 'border-amber-400 bg-amber-50', textColor: 'text-amber-700', desc: 'Seguimiento activo recomendado' },
          { label: 'Frío ❄️', count: cold.length, color: 'border-blue-400 bg-blue-50', textColor: 'text-blue-700', desc: 'Nutrir con contenido e información' },
        ].map(c => (
          <Card key={c.label} className={`border-l-4 ${c.color} shadow-none`}>
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${c.textColor}`}>{c.count}</p>
              <p className="font-medium text-sm">{c.label}</p>
              <p className="text-xs text-slate-500 mt-1">{c.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Tabs defaultValue="hot">
        <TabsList>
          <TabsTrigger value="hot">Calientes ({hot.length})</TabsTrigger>
          <TabsTrigger value="warm">Tibios ({warm.length})</TabsTrigger>
          <TabsTrigger value="cold">Fríos ({cold.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="hot"><div className="space-y-2 mt-3">{renderList(hot)}</div></TabsContent>
        <TabsContent value="warm"><div className="space-y-2 mt-3">{renderList(warm)}</div></TabsContent>
        <TabsContent value="cold"><div className="space-y-2 mt-3">{renderList(cold)}</div></TabsContent>
      </Tabs>
    </div>
  );
}

function AdvisorsTab() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Asesores</h2>
        <p className="text-slate-500 text-sm mt-1">Directorio del equipo de ventas. Cada asesor tiene su clasificación actualizada mensualmente según monto colocado: <strong>Oro</strong> (top performers), <strong>Plata</strong> (nivel medio), <strong>Bronce</strong> (en desarrollo). Los coordinadores gestionan su propio equipo.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DEMO_ADVISORS.map(adv => {
          const advisorCredits = DEMO_CREDITS.filter(c => c.advisor_id === adv.id && c.status === 'Autorizado');
          const totalProduced = advisorCredits.reduce((s, c) => s + c.amount, 0);
          return (
            <Card key={adv.id} className="border border-slate-200 shadow-none">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">{adv.name}</p>
                      {adv.is_coordinator && <Badge className="bg-purple-100 text-purple-700 text-xs">Coordinador</Badge>}
                    </div>
                    <p className="text-xs text-slate-500">{adv.location} · {adv.email}</p>
                  </div>
                  <Badge className={adv.classification === 'Oro' ? 'bg-amber-100 text-amber-800' : adv.classification === 'Plata' ? 'bg-slate-100 text-slate-700' : 'bg-orange-100 text-orange-800'}>
                    <DemoTooltip text="Clasificación mensual por volumen colocado. Se actualiza automáticamente cada inicio de mes.">{adv.classification}</DemoTooltip>
                  </Badge>
                </div>
                <div className="flex gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-400">Créditos autorizados</p>
                    <p className="font-bold text-slate-800">{advisorCredits.length}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Total colocado</p>
                    <p className="font-bold text-emerald-600">{formatCurrency(totalProduced)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function DemoPortal() {
  const [tab, setTab] = useState('dashboard');

  const tabContent = {
    dashboard: <DashboardTab />,
    clients: <ClientsTab />,
    mesa: <MesaTab />,
    tasks: <TasksTab />,
    crm: <CRMTab />,
    comisiones: <ComisionesTab />,
    leads: <LeadsTab />,
    advisors: <AdvisorsTab />,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DemoBanner />
      <DemoNav tab={tab} setTab={setTab} />
      <div className="max-w-6xl mx-auto px-4 py-6">
        {tabContent[tab]}
      </div>
    </div>
  );
}