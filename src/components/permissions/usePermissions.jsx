import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const ROLE_PERMISSIONS = {
  developer: {
    clients:       { view: true,  create: true,  edit: true,  delete: true  },
    credits:       { view: true,  create: true,  edit: true,  delete: true  },
    advisors:      { view: true,  create: true,  edit: true,  delete: true  },
    tasks:         { view: true,  create: true,  edit: true,  delete: true  },
    documents:     { view: true,  create: true,  edit: true,  delete: true  },
    workflows:     { view: true,  create: true,  edit: true,  delete: true  },
    communications:{ view: true,  create: true,  edit: true,  delete: true  },
    opportunities: { view: true,  create: true,  edit: true,  delete: true  },
    users:         { view: true,  create: true,  edit: true,  delete: true  },
    reports:       { download: true },
    client_accesses:{ view: true },
    mesa_control:  { view: true  },
    comisiones:    { view: true  },
  },
  admin: {
    clients:       { view: true,  create: true,  edit: true,  delete: true  },
    credits:       { view: true,  create: true,  edit: true,  delete: true  },
    advisors:      { view: true,  create: true,  edit: true,  delete: true  },
    tasks:         { view: true,  create: true,  edit: true,  delete: true  },
    documents:     { view: true,  create: true,  edit: true,  delete: true  },
    workflows:     { view: true,  create: true,  edit: true,  delete: true  },
    communications:{ view: true,  create: true,  edit: true,  delete: true  },
    opportunities: { view: true,  create: true,  edit: true,  delete: true  },
    users:         { view: true,  create: true,  edit: true,  delete: true  },
    reports:       { download: true },
    client_accesses:{ view: true },
    mesa_control:  { view: true  },
    comisiones:    { view: true  },
  },
  'Mesa de Control': {
    clients:       { view: true,  create: true,  edit: true,  delete: true  },
    credits:       { view: true,  create: true,  edit: true,  delete: true  },
    advisors:      { view: true,  create: true,  edit: true,  delete: false },
    tasks:         { view: true,  create: true,  edit: true,  delete: true  },
    documents:     { view: true,  create: true,  edit: true,  delete: true  },
    workflows:     { view: true,  create: false, edit: false, delete: false },
    communications:{ view: true,  create: true,  edit: true,  delete: true  },
    opportunities: { view: true,  create: true,  edit: true,  delete: true  },
    users:         { view: false, create: false, edit: false, delete: false },
    reports:       { download: false },
    client_accesses:{ view: false },
    mesa_control:  { view: true  },
    comisiones:    { view: false },
  },
  'Asistente de Dirección': {
    clients:       { view: true,  create: true,  edit: true,  delete: false },
    credits:       { view: true,  create: true,  edit: true,  delete: false },
    advisors:      { view: true,  create: false, edit: false, delete: false },
    tasks:         { view: true,  create: true,  edit: true,  delete: false },
    documents:     { view: true,  create: true,  edit: false, delete: false },
    workflows:     { view: false, create: false, edit: false, delete: false },
    communications:{ view: true,  create: true,  edit: true,  delete: false },
    opportunities: { view: true,  create: true,  edit: true,  delete: false },
    users:         { view: false, create: false, edit: false, delete: false },
    reports:       { download: false },
    client_accesses:{ view: false },
    mesa_control:  { view: false },
    comisiones:    { view: false },
  },
  'Asesor': {
    clients:       { view: true,  create: true,  edit: false, delete: false },
    credits:       { view: true,  create: false, edit: false, delete: false },
    advisors:      { view: true,  create: false, edit: false, delete: false },
    tasks:         { view: false, create: false, edit: false, delete: false },
    documents:     { view: true,  create: false, edit: false, delete: false },
    workflows:     { view: false, create: false, edit: false, delete: false },
    communications:{ view: false, create: false, edit: false, delete: false },
    opportunities: { view: true,  create: false, edit: false, delete: false },
    users:         { view: false, create: false, edit: false, delete: false },
    reports:       { download: false },
    client_accesses:{ view: false },
    mesa_control:  { view: false },
    comisiones:    { view: false },
    renovaciones:  { view: true  },
    cumpleanos:    { view: true  },
  },
  // Roles creados desde RolesAdmin (base de datos) — deben coincidir exactamente
  'Administrador': {
    clients:       { view: true,  create: true,  edit: true,  delete: true  },
    credits:       { view: true,  create: true,  edit: true,  delete: true  },
    advisors:      { view: true,  create: true,  edit: true,  delete: true  },
    tasks:         { view: true,  create: true,  edit: true,  delete: true  },
    documents:     { view: true,  create: true,  edit: true,  delete: true  },
    workflows:     { view: true,  create: true,  edit: true,  delete: true  },
    communications:{ view: true,  create: true,  edit: true,  delete: true  },
    opportunities: { view: true,  create: true,  edit: true,  delete: true  },
    users:         { view: true,  create: true,  edit: true,  delete: true  },
    reports:       { download: true },
    client_accesses:{ view: true },
    mesa_control:  { view: true  },
    comisiones:    { view: true  },
  },
  'Coordinador': {
    clients:       { view: true,  create: true,  edit: true,  delete: false },
    credits:       { view: true,  create: true,  edit: true,  delete: false },
    advisors:      { view: true,  create: false, edit: false, delete: false },
    tasks:         { view: true,  create: true,  edit: true,  delete: true  },
    documents:     { view: true,  create: true,  edit: true,  delete: false },
    workflows:     { view: true,  create: false, edit: false, delete: false },
    communications:{ view: true,  create: true,  edit: true,  delete: false },
    opportunities: { view: true,  create: true,  edit: true,  delete: false },
    users:         { view: true,  create: false, edit: false, delete: false },
    reports:       { download: true },
    client_accesses:{ view: false },
    mesa_control:  { view: true  },
    comisiones:    { view: true  },
  },
  'Editor': {
    clients:       { view: true,  create: true,  edit: true,  delete: false },
    credits:       { view: true,  create: true,  edit: true,  delete: false },
    advisors:      { view: true,  create: true,  edit: true,  delete: false },
    tasks:         { view: true,  create: true,  edit: true,  delete: false },
    documents:     { view: true,  create: true,  edit: true,  delete: false },
    workflows:     { view: true,  create: false, edit: false, delete: false },
    communications:{ view: true,  create: true,  edit: true,  delete: false },
    opportunities: { view: true,  create: true,  edit: true,  delete: false },
    users:         { view: false, create: false, edit: false, delete: false },
    reports:       { download: false },
    client_accesses:{ view: false },
    mesa_control:  { view: true  },
    comisiones:    { view: false },
  },
  'Visualizador': {
    clients:       { view: true,  create: false, edit: false, delete: false },
    credits:       { view: true,  create: false, edit: false, delete: false },
    advisors:      { view: true,  create: false, edit: false, delete: false },
    tasks:         { view: true,  create: false, edit: false, delete: false },
    documents:     { view: true,  create: false, edit: false, delete: false },
    workflows:     { view: false, create: false, edit: false, delete: false },
    communications:{ view: true,  create: false, edit: false, delete: false },
    opportunities: { view: true,  create: false, edit: false, delete: false },
    users:         { view: false, create: false, edit: false, delete: false },
    reports:       { download: false },
    client_accesses:{ view: false },
    mesa_control:  { view: true  },
    comisiones:    { view: false },
  },
};

export function usePermissions() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (error) {
        console.error('Error loading user:', error);
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  const getPermissions = () => {
    if (!currentUser) return {}; // Sin permisos si no hay usuario
    const role = currentUser.role;
    if (role === 'admin' || role === 'Administrador') return ROLE_PERMISSIONS['Administrador'];
    if (role === 'developer') return ROLE_PERMISSIONS['developer'];
    // Roles conocidos del sistema
    if (ROLE_PERMISSIONS[role]) return ROLE_PERMISSIONS[role];
    // Rol 'user' o cualquier rol no reconocido → sin acceso
    return {};
  };

  const can = (entity, action) => {
    if (loading) return false; // No mostrar nada mientras carga
    if (!currentUser) return false;
    const perms = getPermissions();
    return perms?.[entity]?.[action] || false;
  };

  const canAny = (entity, actions) => actions.some(action => can(entity, action));
  const canAll = (entity, actions) => actions.every(action => can(entity, action));

  const KNOWN_ROLES = ['admin', 'Administrador', 'developer', 'Mesa de Control', 'Asistente de Dirección', 'Asesor', 'Coordinador', 'Editor', 'Visualizador'];
  const isAdmin = ['admin', 'Administrador', 'developer'].includes(currentUser?.role);
  const isAsesor = currentUser?.role === 'Asesor';
  const isMesaControl = currentUser?.role === 'Mesa de Control';
  const isAsistente = currentUser?.role === 'Asistente de Dirección';
  // Usuario con rol no reconocido (ej: 'user') → sin acceso a nada
  const isUnknownRole = !!currentUser && !KNOWN_ROLES.includes(currentUser?.role);

  return {
    currentUser,
    loading,
    can,
    canAny,
    canAll,
    isAdmin,
    isAsesor,
    isMesaControl,
    isAsistente,
    isUnknownRole,
    userRole: currentUser?.role,
  };
}