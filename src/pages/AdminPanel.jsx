import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Settings, Users, Shield, Key, Database, Activity,
  BarChart3, Bell, Lightbulb, History, ChevronRight,
  UserPlus, Trash2, RefreshCw, AlertTriangle, Check,
  Mail, ChevronDown, Search, CalendarDays, Clock,
  AtSign, Phone, Chrome, UserCog, Pencil
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDate } from '@/components/utils/creditUtils';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { usePermissions } from '@/components/permissions/usePermissions';

const ROLE_CONFIG = {
  admin:                    { label: 'Administrador',          color: 'bg-purple-100 text-purple-800' },
  developer:                { label: 'Desarrollador',          color: 'bg-rose-100 text-rose-800' },
  'Mesa de Control':        { label: 'Mesa de Control',        color: 'bg-blue-100 text-blue-800' },
  'Asistente de Dirección': { label: 'Asistente de Dirección', color: 'bg-emerald-100 text-emerald-800' },
  Asesor:                   { label: 'Asesor',                 color: 'bg-amber-100 text-amber-800' },
  user:                     { label: 'Usuario',                color: 'bg-slate-100 text-slate-700' },
};

const INVITE_ROLES = [
  { value: 'user',  label: 'Usuario' },
  { value: 'admin', label: 'Administrador' },
];

const ALL_ROLES = [
  { value: 'admin',                    label: 'Administrador' },
  { value: 'developer',                label: 'Desarrollador' },
  { value: 'Mesa de Control',          label: 'Mesa de Control' },
  { value: 'Asistente de Dirección',   label: 'Asistente de Dirección' },
  { value: 'Asesor',                   label: 'Asesor' },
];

function getInitials(name, email) {
  if (name) return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return email?.slice(0, 2).toUpperCase() || '??';
}

const SECTIONS = [
  { id: 'overview',  label: 'Resumen',         icon: BarChart3 },
  { id: 'users',     label: 'Usuarios',         icon: Users },
  { id: 'feedback',  label: 'Mejora Continua',  icon: Lightbulb },
  { id: 'system',    label: 'Sistema',           icon: Settings },
];

export default function AdminPanel() {
  const { isAdmin, userRole } = usePermissions();
  const queryClient = useQueryClient();
  const [section, setSection] = useState('overview');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);
  const [inviteEmailSent, setInviteEmailSent] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [activityUser, setActivityUser] = useState(null);
  const [search, setSearch] = useState('');
  // Manual add
  const [manualOpen, setManualOpen] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualRole, setManualRole] = useState('user');
  const [manualLoading, setManualLoading] = useState(false);
  // Edit invitation
  const [editInvOpen, setEditInvOpen] = useState(false);
  const [editInv, setEditInv] = useState(null);
  const [editInvLoading, setEditInvLoading] = useState(false);

  const isDeveloper = userRole === 'developer';

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
  });

  const { data: credits = [] } = useQuery({
    queryKey: ['admin-credits'],
    queryFn: () => base44.entities.Credit.list(),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['admin-clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const { data: feedback = [] } = useQuery({
    queryKey: ['admin-feedback'],
    queryFn: () => base44.entities.Feedback.list(),
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: () => base44.entities.Role.list(),
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['admin-auditlogs'],
    queryFn: () => base44.entities.AuditLog.list('-created_date', 20),
  });

  const { data: pendingInvitations = [] } = useQuery({
    queryKey: ['pending-invitations'],
    queryFn: () => base44.entities.PendingInvitation.list('-created_date'),
  });

  const { data: userAuditLogs = [] } = useQuery({
    queryKey: ['admin-user-auditlogs', activityUser?.email],
    queryFn: () => base44.entities.AuditLog.filter({ changed_by: activityUser?.email }, '-created_date', 50),
    enabled: !!activityUser,
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }) => base44.entities.User.update(userId, { role }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Rol actualizado'); },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId) => base44.entities.User.delete(userId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-users'] }); setDeleteUser(null); toast.success('Usuario eliminado'); },
  });

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const emailError = inviteEmail && !isValidEmail(inviteEmail) ? 'El email no parece válido.' : '';

  const handleInvite = async () => {
    if (!inviteEmail || !isValidEmail(inviteEmail)) return;
    setLoading(true);
    try {
      const res = await base44.functions.invoke('inviteUserAdmin', { email: inviteEmail, role: inviteRole });
      if (res.data?.error) throw new Error(res.data.error);
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['pending-invitations'] });
      setInviteSent(true);
      setInviteEmailSent(res.data?.emailSent ?? false);
    } catch (err) {
      toast.error('Error: ' + (err?.response?.data?.error || err?.message || 'intenta de nuevo'));
    }
    setLoading(false);
  };

  const handleManualAdd = async () => {
    if (!manualEmail || !manualName) return;
    setManualLoading(true);
    const currentUser = await base44.auth.me();
    await base44.entities.PendingInvitation.create({
      email: manualEmail,
      name: manualName,
      role: manualRole,
      invited_by: currentUser.email,
      invited_by_name: currentUser.full_name || currentUser.email,
      status: 'Pendiente',
    });
    queryClient.invalidateQueries({ queryKey: ['pending-invitations'] });
    toast.success(`"${manualName}" agregado. Cuando acceda, cámbia su rol.`);
    setManualOpen(false);
    setManualName('');
    setManualEmail('');
    setManualRole('user');
    setManualLoading(false);
  };

  const handleEditInv = async () => {
    if (!editInv) return;
    setEditInvLoading(true);
    await base44.entities.PendingInvitation.update(editInv.id, {
      email: editInv.email,
      name: editInv.name,
      role: editInv.role,
    });
    queryClient.invalidateQueries({ queryKey: ['pending-invitations'] });
    toast.success('Invitación actualizada');
    setEditInvOpen(false);
    setEditInv(null);
    setEditInvLoading(false);
  };

  const handleCloseInvite = () => {
    setInviteOpen(false);
    setInviteEmail('');
    setInviteRole('user');
    setInviteSent(false);
    setInviteEmailSent(false);
  };

  const visibleUsers = users; // All users visible here (including developer)

  const filteredUsers = visibleUsers.filter(u =>
    !search ||
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  const pendingFeedback = feedback.filter(f => f.status === 'Pendiente').length;
  const activeCredits = credits.filter(c => c.status === 'Activo').length;

  if (!isAdmin && !isDeveloper) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-3" />
          <p className="text-slate-600 dark:text-slate-400">No tienes acceso a esta sección.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="h-6 w-6 text-emerald-600" />
            Panel de Administración
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Centro de control de la plataforma Makleri</p>
        </div>
        <div className="flex gap-2 self-start sm:self-auto">
          <Button variant="outline" onClick={() => setManualOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Agregar manual
          </Button>
          <Button onClick={() => setInviteOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
            <Mail className="h-4 w-4 mr-2" />
            Invitar por email
          </Button>
        </div>
      </div>

      {/* Nav tabs */}
      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
        {SECTIONS.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              section === s.id
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <s.icon className="h-4 w-4" />
            {s.label}
            {s.id === 'feedback' && pendingFeedback > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">{pendingFeedback}</span>
            )}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Usuarios activos', value: visibleUsers.length, icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
              { label: 'Créditos activos', value: activeCredits, icon: BarChart3, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Clientes totales', value: clients.length, icon: Database, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
              { label: 'Sugerencias pendientes', value: pendingFeedback, icon: Lightbulb, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
            ].map(stat => (
              <Card key={stat.label} className="border-0 shadow-sm dark:bg-slate-800">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold dark:text-white">{stat.value}</p>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Quick links */}
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm dark:text-white">Accesos rápidos</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { label: 'Roles y permisos', to: '/RolesAdmin', icon: Key },
                { label: 'Historial', to: '/Historial', icon: History },
                { label: 'Mejora Continua', to: '/MejoraContinua', icon: Lightbulb },
                { label: 'Reportes', to: '/Reportes', icon: BarChart3 },
                { label: 'Notificaciones', to: '/NotificationSettings', icon: Bell },
              ].map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm text-slate-700 dark:text-slate-300"
                >
                  <link.icon className="h-4 w-4 text-emerald-600" />
                  {link.label}
                  <ChevronRight className="h-3 w-3 ml-auto text-slate-400" />
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Recent activity */}
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm dark:text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-600" />
                Actividad reciente del sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {auditLogs.slice(0, 8).map(log => (
                <div key={log.id} className="flex items-start justify-between py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-300 truncate">{log.description}</p>
                    <p className="text-xs text-slate-400">{log.changed_by_name || log.changed_by}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <Badge variant="outline" className="text-xs">{log.entity_type}</Badge>
                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(log.created_date)}</p>
                  </div>
                </div>
              ))}
              {auditLogs.length === 0 && <p className="text-slate-400 text-center py-4 text-sm">Sin actividad reciente</p>}
            </CardContent>
          </Card>
        </div>
      )}

      {/* USERS */}
      {section === 'users' && (
        <div className="space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Total usuarios', value: visibleUsers.length, icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
              { label: 'Administradores', value: visibleUsers.filter(u => u.role === 'admin' || u.role === 'Administrador').length, icon: Shield, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
              { label: 'Roles activos', value: roles.length, icon: UserCog, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' },
            ].map(stat => (
              <Card key={stat.label} className="border-0 shadow-sm dark:bg-slate-800">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xl font-bold dark:text-white">{stat.value}</p>
                    <p className="text-xs text-slate-500">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Users table */}
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <CardTitle className="text-base dark:text-white flex items-center gap-2">
                  <Shield className="h-4 w-4 text-purple-600" />
                  Usuarios registrados
                </CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    placeholder="Buscar usuario..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 h-8 text-sm w-full rounded-md border border-input bg-transparent px-3 py-1 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredUsers.length === 0 ? (
                <p className="text-slate-500 text-center py-12 text-sm">No se encontraron usuarios</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filteredUsers.map(u => {
                    const rc = ROLE_CONFIG[u.role] || ROLE_CONFIG.user;
                    return (
                      <div key={u.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <div className="h-9 w-9 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-semibold text-sm flex items-center justify-center flex-shrink-0">
                          {getInitials(u.full_name, u.email)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{u.full_name || 'Sin nombre'}</p>
                          <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${rc.color} hover:opacity-80`}>
                              {rc.label} <ChevronDown className="h-3 w-3" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {ALL_ROLES.map(opt => (
                              <DropdownMenuItem key={opt.value} onClick={() => updateRoleMutation.mutate({ userId: u.id, role: opt.value })} className="flex items-center justify-between">
                                {opt.label}
                                {u.role === opt.value && <Check className="h-4 w-4 text-emerald-600" />}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                        <div className="hidden lg:flex flex-col items-end gap-0.5 w-36 flex-shrink-0">
                          <div className="flex items-center gap-1 text-xs text-slate-400">
                            <CalendarDays className="h-3 w-3" />
                            <span>{formatDate(u.created_date)}</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setActivityUser(u)} title="Actividad">
                            <Activity className="h-4 w-4 text-slate-400" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDeleteUser(u)}>
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Invitations */}
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-base dark:text-white flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-600" />
                Invitaciones enviadas
                {pendingInvitations.filter(i => i.status === 'Pendiente').length > 0 && (
                  <span className="bg-amber-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                    {pendingInvitations.filter(i => i.status === 'Pendiente').length} pendientes
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {pendingInvitations.length === 0 ? (
                <p className="text-slate-400 text-center py-8 text-sm">No hay invitaciones enviadas</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {pendingInvitations.map(inv => {
                    const rc = ROLE_CONFIG[inv.role] || ROLE_CONFIG.user;
                    const statusColor = inv.status === 'Pendiente'
                      ? 'bg-amber-100 text-amber-700'
                      : inv.status === 'Aceptada'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500';
                    return (
                      <div key={inv.id} className="flex items-center gap-3 px-4 py-3">
                        <div className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {inv.email?.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{inv.name || inv.email}</p>
                          {inv.name && <p className="text-xs text-slate-500 truncate">{inv.email}</p>}
                          <p className="text-xs text-slate-400">Por {inv.invited_by_name || inv.invited_by} · {formatDate(inv.created_date)}</p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rc.color}`}>{rc.label}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor}`}>{inv.status}</span>
                        <div className="flex gap-1 flex-shrink-0">
                          <Button
                            variant="ghost" size="icon" className="h-7 w-7"
                            onClick={() => { setEditInv({ ...inv }); setEditInvOpen(true); }}
                            title="Editar invitación"
                          >
                            <Pencil className="h-3.5 w-3.5 text-slate-400" />
                          </Button>
                          {inv.status === 'Pendiente' && (
                            <Button
                              variant="ghost" size="icon" className="h-7 w-7"
                              onClick={async () => {
                                await base44.entities.PendingInvitation.update(inv.id, { status: 'Cancelada' });
                                queryClient.invalidateQueries({ queryKey: ['pending-invitations'] });
                              }}
                              title="Cancelar invitación"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-400" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* FEEDBACK */}
      {section === 'feedback' && (
        <div className="space-y-3">
          {feedback.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Lightbulb className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No hay sugerencias aún</p>
            </div>
          ) : feedback.map(item => (
            <Card key={item.id} className="border-0 shadow-sm dark:bg-slate-800">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">{item.page_name}</Badge>
                      <Badge className={`text-xs ${
                        item.status === 'Pendiente' ? 'bg-amber-100 text-amber-700' :
                        item.status === 'En revisión' ? 'bg-blue-100 text-blue-700' :
                        item.status === 'Implementado' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>{item.status}</Badge>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{item.comment}</p>
                    <p className="text-xs text-slate-400 mt-1">{item.user_name || item.user_email} · {formatDate(item.created_date)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          <div className="text-center pt-2">
            <Link to="/MejoraContinua">
              <Button variant="outline" size="sm">
                Ver gestión completa <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* SYSTEM */}
      {section === 'system' && (
        <div className="space-y-4">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm dark:text-white flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-600" />
                Información del sistema
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'Plataforma', value: 'Base44 (React + Deno)' },
                { label: 'Total créditos registrados', value: credits.length },
                { label: 'Total clientes', value: clients.length },
                { label: 'Total usuarios', value: users.length },
                { label: 'Registros de auditoría', value: '50+ logs' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <span className="text-sm text-slate-600 dark:text-slate-400">{item.label}</span>
                  <span className="text-sm font-medium text-slate-800 dark:text-white">{item.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm dark:text-white flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-emerald-600" />
                Acciones de mantenimiento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" onClick={() => { queryClient.invalidateQueries(); toast.success('Caché actualizada'); }} className="w-full justify-start">
                <RefreshCw className="h-4 w-4 mr-2 text-emerald-600" />
                Refrescar caché de datos
              </Button>
              <Link to="/Historial" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <History className="h-4 w-4 mr-2 text-blue-600" />
                  Ver historial de auditoría completo
                </Button>
              </Link>
              <Link to="/RolesAdmin" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Key className="h-4 w-4 mr-2 text-purple-600" />
                  Gestionar roles y permisos
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Activity Dialog */}
      <Dialog open={!!activityUser} onOpenChange={() => setActivityUser(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-sm flex items-center justify-center flex-shrink-0">
                {getInitials(activityUser?.full_name, activityUser?.email)}
              </div>
              <div>
                <p>{activityUser?.full_name || activityUser?.email}</p>
                <p className="text-xs font-normal text-slate-500">{activityUser?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm">
            <div className="flex items-center gap-2">
              <AtSign className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs truncate">{activityUser?.email || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Se registró</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs">{formatDate(activityUser?.created_date)}</p>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Historial de acciones ({userAuditLogs.length})
            </h4>
            <div className="space-y-2">
              {userAuditLogs.length === 0 ? (
                <p className="text-slate-400 text-center py-6 text-sm">No hay actividad registrada</p>
              ) : userAuditLogs.map(log => (
                <div key={log.id} className="p-3 border rounded-lg dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <div className="flex items-start justify-between mb-1">
                    <Badge variant="outline" className="text-xs">{log.entity_type}</Badge>
                    <span className="text-xs text-slate-400">{formatDate(log.created_date)}</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{log.description}</p>
                  <p className="text-xs text-slate-400 mt-1">Acción: <span className="font-medium capitalize">{log.action}</span></p>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invite Dialog */}
      <Dialog open={inviteOpen} onOpenChange={handleCloseInvite}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-emerald-600" />
              Invitar Usuario
            </DialogTitle>
          </DialogHeader>

          {inviteSent ? (
            <div className="py-6 flex flex-col items-center text-center gap-4">
              <div className={`h-16 w-16 rounded-full flex items-center justify-center ${inviteEmailSent ? 'bg-emerald-100' : 'bg-amber-100'}`}>
                {inviteEmailSent ? <Check className="h-8 w-8 text-emerald-600" /> : <Mail className="h-8 w-8 text-amber-600" />}
              </div>
              <div className="w-full">
                {inviteEmailSent ? (
                  <>
                    <p className="text-lg font-semibold text-slate-800 dark:text-white">¡Invitación enviada!</p>
                    <p className="text-sm text-slate-500 mt-1">Se envió un correo de invitación a <span className="font-medium text-emerald-700">{inviteEmail}</span></p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold text-slate-800 dark:text-white">Invitación registrada</p>
                    <p className="text-sm text-slate-500 mt-1">El correo automático no pudo enviarse (dominio Resend no verificado). Comparte este enlace manualmente con <span className="font-medium text-slate-700">{inviteEmail}</span>:</p>
                    <div className="mt-3 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-xs text-slate-600 flex-1 truncate">https://app.base44.com/login</span>
                      <Button size="sm" variant="outline" className="h-7 text-xs flex-shrink-0" onClick={() => { navigator.clipboard.writeText('https://app.base44.com/login'); toast.success('Enlace copiado'); }}>
                        Copiar
                      </Button>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">La invitación quedó registrada. Cuando el usuario acceda, cámbia su rol desde la tabla de Usuarios.</p>
                  </>
                )}
              </div>
              <Button onClick={handleCloseInvite} className="w-full bg-emerald-600 hover:bg-emerald-700">
                Cerrar
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <div>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                    className={`mt-1 ${emailError ? 'border-red-400 focus-visible:ring-red-400' : ''}`}
                    onKeyDown={e => e.key === 'Enter' && handleInvite()}
                    autoFocus
                  />
                  {emailError && <p className="text-xs text-red-500 mt-1">⚠️ {emailError}</p>}
                </div>
                <div>
                  <Label>Rol</Label>
                  <Select value={inviteRole} onValueChange={setInviteRole}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INVITE_ROLES.map(r => (
                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-3 text-xs text-slate-600 dark:text-slate-400">
                  Se enviará un correo de invitación. El usuario podrá unirse con cualquier cuenta de Google o email. Puedes cambiar su rol específico después desde la tabla de Usuarios.
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={handleCloseInvite} disabled={loading}>Cancelar</Button>
                <Button onClick={handleInvite} disabled={loading || !inviteEmail || !isValidEmail(inviteEmail)} className="bg-emerald-600 hover:bg-emerald-700 min-w-[160px]">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Enviando invitación...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Enviar invitación
                    </span>
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Manual Add Dialog */}
      <Dialog open={manualOpen} onOpenChange={open => { if (!open) { setManualOpen(false); setManualName(''); setManualEmail(''); setManualRole('user'); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-emerald-600" />
              Agregar usuario manualmente
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Nombre *</Label>
              <Input
                placeholder="Nombre completo"
                value={manualName}
                onChange={e => setManualName(e.target.value)}
                className="mt-1"
                autoFocus
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                placeholder="correo@ejemplo.com"
                value={manualEmail}
                onChange={e => setManualEmail(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Rol</Label>
              <Select value={manualRole} onValueChange={setManualRole}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-xs text-blue-700 dark:text-blue-300">
              El usuario quedará registrado como invitación pendiente. Cuando acceda al portal con ese email, cámbia su rol desde la tabla de Usuarios.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setManualOpen(false)} disabled={manualLoading}>Cancelar</Button>
            <Button onClick={handleManualAdd} disabled={manualLoading || !manualName || !manualEmail} className="bg-emerald-600 hover:bg-emerald-700">
              {manualLoading ? (
                <span className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Guardando...
                </span>
              ) : 'Agregar usuario'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Invitation Dialog */}
      <Dialog open={editInvOpen} onOpenChange={open => { if (!open) { setEditInvOpen(false); setEditInv(null); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5 text-emerald-600" />
              Editar invitación
            </DialogTitle>
          </DialogHeader>
          {editInv && (
            <div className="space-y-4 py-2">
              <div>
                <Label>Nombre</Label>
                <Input
                  value={editInv.name || ''}
                  onChange={e => setEditInv({ ...editInv, name: e.target.value })}
                  className="mt-1"
                  placeholder="Nombre del usuario"
                />
              </div>
              <div>
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={editInv.email || ''}
                  onChange={e => setEditInv({ ...editInv, email: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Rol</Label>
                <Select value={editInv.role} onValueChange={v => setEditInv({ ...editInv, role: v })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_ROLES.map(r => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditInvOpen(false); setEditInv(null); }} disabled={editInvLoading}>Cancelar</Button>
            <Button onClick={handleEditInv} disabled={editInvLoading || !editInv?.email} className="bg-emerald-600 hover:bg-emerald-700">
              {editInvLoading ? (
                <span className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Guardando...
                </span>
              ) : 'Guardar cambios'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará a "<strong>{deleteUser?.full_name || deleteUser?.email}</strong>". Los datos creados no se borrarán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteUserMutation.mutate(deleteUser.id)} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}