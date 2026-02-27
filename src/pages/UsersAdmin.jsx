import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Shield, Pencil, Trash2, Plus, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { formatDate } from '@/components/utils/creditUtils';
import { useQuery as useRolesQuery } from '@tanstack/react-query';

export default function UsersAdmin() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteUser, setDeleteUser] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [viewingActivity, setViewingActivity] = useState(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list()
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list()
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['auditLogs', viewingActivity?.email],
    queryFn: () => base44.entities.AuditLog.filter({ changed_by: viewingActivity?.email }, '-created_date', 50),
    enabled: !!viewingActivity
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId) => {
      // Note: Only admins can delete users through Base44's built-in User entity security
      await base44.entities.User.delete(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setDeleteUser(null);
    }
  });

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setLoading(true);
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole);
      
      // Si se proporcionó un nombre, actualizarlo después de la invitación
      if (inviteName) {
        // Esperar un poco para que el usuario se cree
        setTimeout(async () => {
          const users = await base44.entities.User.filter({ email: inviteEmail });
          if (users[0]) {
            await base44.entities.User.update(users[0].id, { full_name: inviteName });
          }
          queryClient.invalidateQueries({ queryKey: ['users'] });
        }, 2000);
      }
      
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setDialogOpen(false);
      setInviteEmail('');
      setInviteName('');
      setInviteRole('user');
    } catch (error) {
      console.error('Error inviting user:', error);
    }
    setLoading(false);
  };

  const roleColors = {
    admin: 'bg-purple-100 text-purple-800',
    Administrador: 'bg-purple-100 text-purple-800',
    Editor: 'bg-blue-100 text-blue-800',
    Visualizador: 'bg-slate-100 text-slate-700',
    Coordinador: 'bg-emerald-100 text-emerald-800',
    Asesor: 'bg-amber-100 text-amber-800',
    user: 'bg-blue-100 text-blue-800'
  };

  const getRoleLabel = (role) => {
    if (role === 'admin') return 'Administrador';
    return role || 'Usuario';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Usuarios</h1>
          <p className="text-slate-500 dark:text-slate-400">Administración de usuarios del sistema</p>
        </div>
        <Button 
          onClick={() => setDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Invitar Usuario
        </Button>
      </div>

      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            Usuarios Registrados ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : users.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay usuarios registrados
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Puesto</TableHead>
                    <TableHead>Área</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Fecha Registro</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium dark:text-white">
                        {user.full_name || 'Sin nombre'}
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400">{user.email}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400">{user.position || '-'}</TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400">{user.area || '-'}</TableCell>
                      <TableCell>
                        <Badge className={roleColors[user.role] || roleColors.user}>
                          {user.role === 'admin' ? 'Administrador' : 'Usuario'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-500">
                        {formatDate(user.created_date)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setViewingActivity(user)}
                            title="Ver actividad"
                          >
                            <Activity className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteUser(user)}
                            title="Eliminar usuario"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Dialog */}
      <Dialog open={!!viewingActivity} onOpenChange={() => setViewingActivity(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Actividad de {viewingActivity?.full_name || viewingActivity?.email}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {auditLogs.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No hay actividad registrada</p>
            ) : (
              auditLogs.map(log => (
                <div key={log.id} className="p-3 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="outline">{log.entity_type}</Badge>
                    <span className="text-xs text-slate-500">{formatDate(log.created_date)}</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{log.description}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Acción: <span className="font-medium">{log.action}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete User Confirmation */}
      <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente a "{deleteUser?.full_name || deleteUser?.email}". Los datos creados por este usuario no se eliminarán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteUserMutation.mutate(deleteUser.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Invite Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invitar Usuario</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                placeholder="correo@ejemplo.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Nombre Completo</Label>
              <Input
                placeholder="Nombre completo del usuario"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                className="mt-1"
              />
              <p className="text-xs text-slate-500 mt-1">
                Opcional: Se asignará automáticamente al crear el usuario
              </p>
            </div>
            <div>
              <Label>Rol</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="user">Usuario</SelectItem>
                  {roles.map(role => (
                    <SelectItem key={role.id} value={role.name}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleInvite} 
              disabled={loading || !inviteEmail}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? 'Enviando...' : 'Enviar Invitación'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}