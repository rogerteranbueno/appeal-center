import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users, Shield, Trash2, Plus, Activity, Mail, Search,
  ChevronDown, Check, UserCog, Clock, CalendarDays, AtSign,
  Phone, Pencil, RefreshCw, Key, X, Save
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate } from '@/components/utils/creditUtils';
import { toast } from 'sonner';

const ROLE_CONFIG = {
  admin:                    { label: 'Administrador',           color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
  Administrador:            { label: 'Administrador',           color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
  'Mesa de Control':        { label: 'Mesa de Control',         color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
  'Asistente de Dirección': { label: 'Asistente de Dirección', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
  Asesor:                   { label: 'Asesor',                  color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
  user:                     { label: 'Sin rol',                 color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
};

const ALL_ROLES = [
  { value: 'admin',                    label: 'Administrador',           desc: 'Acceso total' },
  { value: 'Mesa de Control',          label: 'Mesa de Control',         desc: 'Gestión de trámites' },
  { value: 'Asistente de Dirección',   label: 'Asistente de Dirección',  desc: 'Captura y registro' },
  { value: 'Asesor',                   label: 'Asesor',                  desc: 'Solo sus clientes y comisiones' },
];

function getInitials(name, email) {
  if (name) return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return email?.slice(0, 2).toUpperCase() || '??';
}

function UserAvatar({ name, email, size = 'md' }) {
  const cls = size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-10 w-10 text-sm';
  return (
    <div className={`${cls} rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-center flex-shrink-0`}>
      {getInitials(name, email)}
    </div>
  );
}

export default function UsersAdmin() {
  const queryClient = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);
  const [activityUser, setActivityUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Edit form state
  const [editForm, setEditForm] = useState({});

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list()
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list()
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['auditLogs', activityUser?.email],
    queryFn: () => base44.entities.AuditLog.filter({ changed_by: activityUser?.email }, '-created_date', 50),
    enabled: !!activityUser
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, data }) => base44.entities.User.update(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Usuario actualizado');
      setEditUser(null);
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId) => base44.entities.User.delete(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setDeleteUser(null);
      toast.success('Usuario eliminado');
    }
  });

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const emailError = inviteEmail && !isValidEmail(inviteEmail) ? 'El email no parece válido.' : '';

  const handleInvite = async () => {
    if (!inviteEmail || emailError) return;
    setInviteLoading(true);
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setInviteOpen(false);
      setInviteEmail('');
      setInviteRole('user');
      toast.success('Invitación enviada');
    } catch {
      toast.error('Error al enviar la invitación');
    }
    setInviteLoading(false);
  };

  const handleResendInvite = async (user) => {
    try {
      await base44.users.inviteUser(user.email, user.role || 'user');
      toast.success(`Invitación reenviada a ${user.email}`);
    } catch {
      toast.error('No se pudo reenviar la invitación');
    }
  };

  const openEdit = (user) => {
    setEditForm({
      full_name: user.full_name || '',
      phone: user.phone || '',
      location: user.location || '',
      role: user.role || 'user',
    });
    setEditUser(user);
  };

  const handleSaveEdit = () => {
    updateUserMutation.mutate({ userId: editUser.id, data: editForm });
  };

  const filtered = users.filter(u =>
    u.role !== 'developer' && (
      !search ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.role?.toLowerCase().includes(search.toLowerCase())
    )
  );

  const stats = {
    total: users.filter(u => u.role !== 'developer').length,
    admins: users.filter(u => u.role === 'admin' || u.role === 'Administrador').length,
    asesores: users.filter(u => u.role === 'Asesor').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Usuarios</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Gestiona accesos, roles y permisos del equipo</p>
        </div>
        <Button onClick={() => setInviteOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 self-start sm:self-auto">
          <Plus className="h-4 w-4 mr-2" />
          Invitar Usuario
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total usuarios', value: stats.total, icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Administradores', value: stats.admins, icon: Shield, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
          { label: 'Asesores', value: stats.asesores, icon: UserCog, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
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

      {/* Users List */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <CardTitle className="text-base dark:text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-purple-600" />
              Usuarios registrados
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar usuario..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-8 text-sm"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 text-center py-12 text-sm">No se encontraron usuarios</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map(user => {
                const rc = ROLE_CONFIG[user.role] || ROLE_CONFIG.user;
                return (
                  <div key={user.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
                    <UserAvatar name={user.full_name} email={user.email} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                        {user.full_name || <span className="text-slate-400 italic">Sin nombre</span>}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      {user.phone && <p className="text-xs text-slate-400">{user.phone}</p>}
                    </div>

                    <Badge className={`hidden sm:inline-flex text-xs ${rc.color}`}>{rc.label}</Badge>

                    <div className="hidden lg:flex items-center gap-1 text-xs text-slate-400 w-32 flex-shrink-0">
                      <CalendarDays className="h-3 w-3" />
                      <span>{formatDate(user.created_date)}</span>
                    </div>

                    {/* Actions - visible on hover */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => openEdit(user)}
                        title="Editar usuario"
                      >
                        <Pencil className="h-4 w-4 text-slate-500" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => handleResendInvite(user)}
                        title="Reenviar invitación"
                      >
                        <RefreshCw className="h-4 w-4 text-emerald-500" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => setActivityUser(user)}
                        title="Ver actividad"
                      >
                        <Activity className="h-4 w-4 text-blue-400" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => setDeleteUser(user)}
                        title="Eliminar"
                      >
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

      {/* ── INVITE DIALOG ── */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-emerald-600" />
              Invitar Usuario
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                placeholder="correo@ejemplo.com"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                className={`mt-1 ${emailError ? 'border-red-400' : ''}`}
                onKeyDown={e => e.key === 'Enter' && handleInvite()}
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
                  {ALL_ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label} — {r.desc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-3 text-xs text-slate-500">
              Se enviará un correo de invitación. El usuario podrá unirse con Google o email/contraseña.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancelar</Button>
            <Button onClick={handleInvite} disabled={inviteLoading || !inviteEmail || !!emailError} className="bg-emerald-600 hover:bg-emerald-700">
              {inviteLoading ? 'Enviando...' : 'Enviar invitación'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── EDIT USER DIALOG ── */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <UserAvatar name={editUser?.full_name} email={editUser?.email} size="sm" />
              <div>
                <p className="text-base">Editar usuario</p>
                <p className="text-xs font-normal text-slate-500">{editUser?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label>Nombre completo</Label>
              <Input
                className="mt-1"
                value={editForm.full_name || ''}
                onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))}
                placeholder="Nombre del usuario"
              />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input
                className="mt-1"
                value={editForm.phone || ''}
                onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+52 55 0000 0000"
              />
            </div>
            <div>
              <Label>Rol / Acceso</Label>
              <Select value={editForm.role || 'user'} onValueChange={v => setEditForm(f => ({ ...f, role: v }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value}>
                      <div>
                        <span className="font-medium">{r.label}</span>
                        <span className="text-slate-400 ml-1 text-xs">— {r.desc}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Password reset note */}
            <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-3 flex gap-2 text-xs text-amber-700 dark:text-amber-300">
              <Key className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Restablecer contraseña</p>
                <p className="mt-0.5 text-amber-600 dark:text-amber-400">
                  El usuario puede hacerlo desde la pantalla de inicio de sesión con "¿Olvidaste tu contraseña?". 
                  El administrador no puede cambiar contraseñas directamente por seguridad.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>
              <X className="h-4 w-4 mr-1" /> Cancelar
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={updateUserMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Save className="h-4 w-4 mr-1" />
              {updateUserMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── ACTIVITY DIALOG ── */}
      <Dialog open={!!activityUser} onOpenChange={() => setActivityUser(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <UserAvatar name={activityUser?.full_name} email={activityUser?.email} size="sm" />
              <div>
                <p>{activityUser?.full_name || activityUser?.email}</p>
                <p className="text-xs font-normal text-slate-500">{activityUser?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm">
            <div className="flex items-center gap-2">
              <AtSign className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="font-medium text-xs truncate">{activityUser?.email || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Teléfono</p>
                <p className="font-medium text-xs">{activityUser?.phone || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Registrado</p>
                <p className="font-medium text-xs">{formatDate(activityUser?.created_date)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Última actividad</p>
                <p className="font-medium text-xs">{formatDate(activityUser?.updated_date) || '—'}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Historial de acciones ({auditLogs.length})
            </h4>
            <div className="space-y-2">
              {auditLogs.length === 0 ? (
                <p className="text-slate-400 text-center py-6 text-sm">No hay actividad registrada</p>
              ) : auditLogs.map(log => (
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

      {/* ── DELETE CONFIRMATION ── */}
      <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará permanentemente a <strong>{deleteUser?.full_name || deleteUser?.email}</strong>. Los datos creados por este usuario no se borrarán.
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