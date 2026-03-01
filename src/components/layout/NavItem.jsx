import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronRight } from 'lucide-react';
import { createPortal } from 'react-dom';

const NAV_DESCRIPTIONS = {
  Dashboard: 'Resumen general del sistema: métricas, alertas y actividad reciente.',
  CRMDashboard: 'Gestión de relaciones con clientes: comunicaciones y pipeline de ventas.',
  Clients: 'Lista y gestión completa de clientes registrados.',
  ClientOnboarding: 'Proceso guiado para incorporar nuevos clientes paso a paso.',
  Tasks: 'Administración de tareas asignadas al equipo.',
  LeadScoring: 'Evaluación y calificación automática de leads por temperatura y puntaje.',
  SabanaPagos: 'Calendario y control de pagos programados de créditos.',
  MesaControl: 'Seguimiento y gestión de trámites de crédito en proceso.',
  Comisiones: 'Registro y control de comisiones por crédito.',
  Reportes: 'Reportes y estadísticas de ventas, créditos y asesores.',
  CustomDashboard: 'Panel personalizable con widgets a tu medida.',
  Advisors: 'Gestión de asesores y coordinadores del equipo.',
  WorkflowAdmin: 'Configuración de flujos de trabajo automatizados.',
  UsersAdmin: 'Administración de usuarios y permisos de acceso.',
  RolesAdmin: 'Configuración de roles y permisos del sistema.',
  GlobalSearch: 'Búsqueda global en clientes, créditos, tareas y más.',
};

export default function NavItem({ item, isActive, onClose }) {
  const [tooltip, setTooltip] = useState(false);
  const timerRef = useRef(null);

  const startTimer = () => {
    timerRef.current = setTimeout(() => setTooltip(true), 2000);
  };

  const clearTimer = () => {
    clearTimeout(timerRef.current);
    setTooltip(false);
  };

  return (
    <div className="relative" onMouseEnter={startTimer} onMouseLeave={clearTimer}>
      <Link
        to={createPageUrl(item.page)}
        onClick={onClose}
        className={`
          flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
          ${isActive ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-800/50'}
        `}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        <span className="font-medium">{item.name}</span>
        {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
      </Link>

      {tooltip && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 pointer-events-none">
          <div className="bg-slate-900 text-white text-xs rounded-lg px-3 py-2 shadow-xl max-w-[200px] leading-relaxed whitespace-normal">
            <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-t-transparent border-b-transparent border-r-slate-900" />
            <p className="font-semibold text-emerald-300 mb-0.5">{item.name}</p>
            <p className="text-slate-300">{NAV_DESCRIPTIONS[item.page] || ''}</p>
          </div>
        </div>
      )}
    </div>
  );
}