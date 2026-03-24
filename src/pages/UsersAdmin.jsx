import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Shield, Trash2, Plus, Activity, Mail, Search, ChevronDown, Check, UserCog, Clock, CalendarDays, Chrome, AtSign, Phone } from 'lucide-react';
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
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate } from '@/components/utils/creditUtils';
import { toast } from 'sonner';

const ROLE_CONFIG = {
  admin:                    { label: 'Administrador',         color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
  Administrador:            { label: 'Administrador',         color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
  'Mesa de Control':        { label: 'Mesa de Control',       color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
  'Asistente de Dirección': { label: 'Asistente de Dirección', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
  Asesor:                   { label: 'Asesor',                color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
  user:                     { label: 'Usuario',               color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
};

function getInitials(name, email) {
  if (name) return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return email?.slice(0, 2).toUpperCase() || '??';
}

function UserAvatar({ name, email, size = 'md' }) {
  const cls = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
  return (
    <div className={`${cls} rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-center flex-shrink-0`}>
      {getInitials(name, email)}
    </div>
  );
}

export default function UsersAdmin() {
  const queryClient = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [activityUser, setActivityUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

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

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }) => base44.entities.User.update(userId, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Rol actualizado');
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
  const emailError = inviteEmail && !isValidEmail(inviteEmail) ? 'El email no parece válido, revisa que esté bien escrito.' : '';

  const handleInvite = async () => {
    if (!inviteEmail || emailError) return;
    setLoading(true);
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
    setLoading(false);
  };

  const allRoleOptions = [
    { value: 'admin', label: 'Administrador' },
    { value: 'Mesa de Control', label: 'Mesa de Control' },
    { value: 'Asistente de Dirección', label: 'Asistente de Dirección' },
    { value: 'Asesor', label: 'Asesor' },
  ];

  const filtered = users.filter(u =>
    u.role !== 'developer' && (
      !search ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.role?.toLowerCase().includes(search.toLowerCase())
    )
  );

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === 'admin' || u.role === 'Administrador').length,
    active: users.length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Usuarios</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Gestiona quién accede al portal y con qué permisos</p>
        </div>
        <Button onClick={() => setInviteOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 self-start sm:self-auto">
          <Plus className="h-4 w-4 mr-2" />
          Invitar Usuario
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Total usuarios', value: stats.total, icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Administradores', value: stats.admins, icon: Shield, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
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

      {/* Users Table */}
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
              {[1,2,3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500 text-center py-12 text-sm">No se encontraron usuarios</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map(user => {
                const rc = ROLE_CONFIG[user.role] || ROLE_CONFIG.user;
                return (
                  <div key={user.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <UserAvatar name={user.full_name} email={user.email} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                        {user.full_name || 'Sin nombre'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    {/* Role selector inline */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${rc.color} hover:opacity-80 transition-opacity`}>
                          {rc.label}
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {allRoleOptions.map(opt => (
                          <DropdownMenuItem
                            key={opt.value}
                            onClick={() => updateRoleMutation.mutate({ userId: user.id, role: opt.value })}
                            className="flex items-center justify-between"
                          >
                            {opt.label}
                            {user.role === opt.value && <Check className="h-4 w-4 text-emerald-600" />}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <div className="hidden lg:flex flex-col items-end gap-0.5 w-36 flex-shrink-0">
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <CalendarDays className="h-3 w-3" />
                        <span>Registrado {formatDate(user.created_date)}</span>
                      </div>
                      {user.updated_date && user.updated_date !== user.created_date && (
                        <div className="flex items-center gap-1 text-xs text-slate-300">
                          <Clock className="h-3 w-3" />
                          <span>Activo {formatDate(user.updated_date)}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setActivityUser(user)} title="Actividad">
                        <Activity className="h-4 w-4 text-slate-400" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDeleteUser(user)} title="Eliminar">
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

      {/* Invite Dialog */}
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
                className={`mt-1 ${emailError ? 'border-red-400 focus-visible:ring-red-400' : ''}`}
                onKeyDown={e => e.key === 'Enter' && handleInvite()}
              />
              {emailError && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  ⚠️ {emailError}
                </p>
              )}
            </div>
            <div>
              <Label>Rol</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador — acceso total</SelectItem>
                  <SelectItem value="Mesa de Control">Mesa de Control — gestión de trámites</SelectItem>
                  <SelectItem value="Asistente de Dirección">Asistente de Dirección — captura y registro</SelectItem>
                  <SelectItem value="Asesor">Asesor — solo sus clientes y comisiones</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-700/50 p-3 text-xs text-slate-600 dark:text-slate-400">
              Se enviará un correo de invitación. El usuario podrá unirse con cualquier cuenta de Google o email.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancelar</Button>
            <Button onClick={handleInvite} disabled={loading || !inviteEmail || !!emailError} className="bg-emerald-600 hover:bg-emerald-700">
              {loading ? 'Enviando...' : 'Enviar invitación'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Activity Dialog */}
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

          {/* User profile info */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <AtSign className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs truncate">{activityUser?.email || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Teléfono</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs">{activityUser?.phone || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Se registró</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs">{formatDate(activityUser?.created_date)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Última actividad</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs">{formatDate(activityUser?.updated_date) || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <Chrome className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Método de acceso</p>
                <p className="font-medium text-slate-700 dark:text-slate-300 text-xs">
                  {activityUser?.email?.endsWith('gmail.com') ? '📧 Posiblemente Google' : '✉️ Email / contraseña'}
                  {' — '}<span className="text-slate-400">Base44 gestiona la autenticación de forma segura</span>
                </p>
              </div>
            </div>
          </div>

          {/* Audit logs */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Historial de acciones ({auditLogs.length})
            </h4>
            <div className="space-y-2">
              {auditLogs.length === 0 ? (
                <p className="text-slate-400 text-center py-6 text-sm">No hay actividad registrada para este usuario</p>
              ) : auditLogs.map(log => (
                <div key={log.id} className="p-3 border rounded-lg dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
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

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará permanentemente a "<strong>{deleteUser?.full_name || deleteUser?.email}</strong>". Los datos creados por este usuario no se borrarán.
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