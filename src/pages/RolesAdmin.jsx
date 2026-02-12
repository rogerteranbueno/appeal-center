import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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

const ENTITIES = [
  { key: 'clients', label: 'Clientes' },
  { key: 'credits', label: 'Créditos' },
  { key: 'advisors', label: 'Asesores' },
  { key: 'users', label: 'Usuarios' },
];

const PERMISSIONS = [
  { key: 'view', label: 'Ver' },
  { key: 'create', label: 'Crear' },
  { key: 'edit', label: 'Editar' },
  { key: 'delete', label: 'Eliminar' },
];

const DEFAULT_ROLES = [
  {
    name: 'Administrador',
    description: 'Acceso completo al sistema',
    is_system: true,
    permissions: {
      clients: { view: true, create: true, edit: true, delete: true },
      credits: { view: true, create: true, edit: true, delete: true },
      advisors: { view: true, create: true, edit: true, delete: true },
      users: { view: true, create: true, edit: true, delete: true },
    }
  },
  {
    name: 'Gestor de Créditos',
    description: 'Gestión de clientes y créditos',
    is_system: true,
    permissions: {
      clients: { view: true, create: true, edit: true, delete: false },
      credits: { view: true, create: true, edit: true, delete: false },
      advisors: { view: true, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
    }
  },
  {
    name: 'Analista',
    description: 'Solo lectura para análisis y reportes',
    is_system: true,
    permissions: {
      clients: { view: true, create: false, edit: false, delete: false },
      credits: { view: true, create: false, edit: false, delete: false },
      advisors: { view: true, create: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
    }
  },
];

const emptyPermissions = () => ({
  clients: { view: false, create: false, edit: false, delete: false },
  credits: { view: false, create: false, edit: false, delete: false },
  advisors: { view: false, create: false, edit: false, delete: false },
  users: { view: false, create: false, edit: false, delete: false },
});

export default function RolesAdmin() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [deleteRole, setDeleteRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: emptyPermissions()
  });

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list()
  });

  const createRoleMutation = useMutation({
    mutationFn: (data) => base44.entities.Role.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] })
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Role.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] })
  });

  const deleteRoleMutation = useMutation({
    mutationFn: (id) => base44.entities.Role.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] })
  });

  // Create default roles if none exist
  useEffect(() => {
    if (!isLoading && roles.length === 0) {
      DEFAULT_ROLES.forEach(role => {
        createRoleMutation.mutate(role);
      });
    }
  }, [isLoading, roles.length]);

  const handleOpenDialog = (role = null) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description || '',
        permissions: role.permissions || emptyPermissions()
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: '',
        description: '',
        permissions: emptyPermissions()
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (editingRole) {
      await updateRoleMutation.mutateAsync({ id: editingRole.id, data: formData });
    } else {
      await createRoleMutation.mutateAsync(formData);
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    await deleteRoleMutation.mutateAsync(deleteRole.id);
    setDeleteRole(null);
  };

  const togglePermission = (entity, permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [entity]: {
          ...prev.permissions[entity],
          [permission]: !prev.permissions[entity]?.[permission]
        }
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Roles y Permisos</h1>
          <p className="text-slate-500 dark:text-slate-400">Gestiona los roles y permisos del sistema</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Rol
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid gap-4">
          {roles.map(role => (
            <Card key={role.id} className="border-0 shadow-sm dark:bg-slate-800">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{role.name}</h3>
                      {role.is_system && (
                        <Badge variant="outline" className="text-xs">Sistema</Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{role.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(role)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {!role.is_system && (
                      <Button variant="ghost" size="sm" onClick={() => setDeleteRole(role)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b dark:border-slate-700">
                        <th className="text-left py-2 font-medium">Entidad</th>
                        {PERMISSIONS.map(p => (
                          <th key={p.key} className="text-center py-2 font-medium">{p.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ENTITIES.map(entity => (
                        <tr key={entity.key} className="border-b dark:border-slate-700 last:border-0">
                          <td className="py-2">{entity.label}</td>
                          {PERMISSIONS.map(p => (
                            <td key={p.key} className="text-center py-2">
                              {role.permissions?.[entity.key]?.[p.key] ? (
                                <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                              ) : (
                                <X className="h-4 w-4 text-slate-300 mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Role Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingRole ? 'Editar Rol' : 'Nuevo Rol'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nombre</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="mb-3 block">Permisos</Label>
              <div className="overflow-x-auto border rounded-lg dark:border-slate-700">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800">
                      <th className="text-left p-3 font-medium">Entidad</th>
                      {PERMISSIONS.map(p => (
                        <th key={p.key} className="text-center p-3 font-medium">{p.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ENTITIES.map(entity => (
                      <tr key={entity.key} className="border-t dark:border-slate-700">
                        <td className="p-3">{entity.label}</td>
                        {PERMISSIONS.map(p => (
                          <td key={p.key} className="text-center p-3">
                            <Checkbox
                              checked={formData.permissions?.[entity.key]?.[p.key] || false}
                              onCheckedChange={() => togglePermission(entity.key, p.key)}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteRole} onOpenChange={() => setDeleteRole(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar rol?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente el rol "{deleteRole?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}