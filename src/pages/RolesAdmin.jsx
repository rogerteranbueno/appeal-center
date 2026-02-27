import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, Plus, Edit, Trash2, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import RoleEditor from '@/components/roles/RoleEditor';
import { toast } from 'sonner';
import { useAuditLog } from '@/components/audit/useAuditLog';

export default function RolesAdmin() {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [deleteRole, setDeleteRole] = useState(null);
  const queryClient = useQueryClient();

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list('-created_date')
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list()
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Role.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Rol eliminado');
      setDeleteRole(null);
    }
  });

  // Crear roles por defecto si no existen
  useEffect(() => {
    const createDefaultRoles = async () => {
      if (roles.length === 0) {
        const defaultRoles = [
          {
            name: 'Administrador',
            description: 'Acceso completo a todas las secciones y funcionalidades',
            is_system: true,
            permissions: {
              clients: { view: true, create: true, edit: true, delete: true },
              credits: { view: true, create: true, edit: true, delete: true },
              advisors: { view: true, create: true, edit: true, delete: true },
              tasks: { view: true, create: true, edit: true, delete: true },
              documents: { view: true, create: true, edit: true, delete: true },
              workflows: { view: true, create: true, edit: true, delete: true },
              communications: { view: true, create: true, edit: true, delete: true },
              opportunities: { view: true, create: true, edit: true, delete: true },
              users: { view: true, create: true, edit: true, delete: true }
            }
          },
          {
            name: 'Editor',
            description: 'Puede ver, crear y editar registros, pero no eliminarlos',
            is_system: true,
            permissions: {
              clients: { view: true, create: true, edit: true, delete: false },
              credits: { view: true, create: true, edit: true, delete: false },
              advisors: { view: true, create: true, edit: true, delete: false },
              tasks: { view: true, create: true, edit: true, delete: false },
              documents: { view: true, create: true, edit: true, delete: false },
              workflows: { view: true, create: false, edit: false, delete: false },
              communications: { view: true, create: true, edit: true, delete: false },
              opportunities: { view: true, create: true, edit: true, delete: false },
              users: { view: false, create: false, edit: false, delete: false }
            }
          },
          {
            name: 'Visualizador',
            description: 'Solo puede consultar información, sin crear ni modificar',
            is_system: true,
            permissions: {
              clients: { view: true, create: false, edit: false, delete: false },
              credits: { view: true, create: false, edit: false, delete: false },
              advisors: { view: true, create: false, edit: false, delete: false },
              tasks: { view: true, create: false, edit: false, delete: false },
              documents: { view: true, create: false, edit: false, delete: false },
              workflows: { view: false, create: false, edit: false, delete: false },
              communications: { view: true, create: false, edit: false, delete: false },
              opportunities: { view: true, create: false, edit: false, delete: false },
              users: { view: false, create: false, edit: false, delete: false }
            }
          },
          {
            name: 'Coordinador',
            description: 'Coordinador de equipo con amplio acceso operativo',
            is_system: false,
            permissions: {
              clients: { view: true, create: true, edit: true, delete: false },
              credits: { view: true, create: true, edit: true, delete: false },
              advisors: { view: true, create: false, edit: false, delete: false },
              tasks: { view: true, create: true, edit: true, delete: true },
              documents: { view: true, create: true, edit: true, delete: false },
              workflows: { view: true, create: false, edit: false, delete: false },
              communications: { view: true, create: true, edit: true, delete: false },
              opportunities: { view: true, create: true, edit: true, delete: false },
              users: { view: true, create: false, edit: false, delete: false }
            }
          },
          {
            name: 'Asesor',
            description: 'Asesor de créditos con acceso a clientes y trámites propios',
            is_system: false,
            permissions: {
              clients: { view: true, create: true, edit: true, delete: false },
              credits: { view: true, create: true, edit: true, delete: false },
              advisors: { view: true, create: false, edit: false, delete: false },
              tasks: { view: true, create: true, edit: true, delete: false },
              documents: { view: true, create: true, edit: false, delete: false },
              workflows: { view: false, create: false, edit: false, delete: false },
              communications: { view: true, create: true, edit: true, delete: false },
              opportunities: { view: true, create: true, edit: true, delete: false },
              users: { view: false, create: false, edit: false, delete: false }
            }
          }
        ];

        for (const role of defaultRoles) {
          await base44.entities.Role.create(role);
        }
        queryClient.invalidateQueries({ queryKey: ['roles'] });
      }
    };

    createDefaultRoles();
  }, [roles.length]);

  const getUsersWithRole = (roleName) => {
    return users.filter(u => u.role === roleName).length;
  };

  const getPermissionSummary = (permissions) => {
    if (!permissions) return '0 permisos';
    const total = Object.values(permissions).reduce((sum, entity) => {
      return sum + Object.values(entity).filter(Boolean).length;
    }, 0);
    return `${total} permisos`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Roles y Permisos</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Gestiona roles y permisos granulares para cada entidad
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingRole(null);
            setEditorOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Rol
        </Button>
      </div>

      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <Shield className="h-5 w-5 text-purple-600" />
            Roles Configurados ({roles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {roles.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay roles configurados. Crea el primer rol.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Usuarios</TableHead>
                  <TableHead>Permisos</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="w-24"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium dark:text-white">
                      {role.name}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                      {role.description || '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {getUsersWithRole(role.name)} usuarios
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {getPermissionSummary(role.permissions)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {role.is_system ? (
                        <Badge className="bg-blue-100 text-blue-700">Sistema</Badge>
                      ) : (
                        <Badge variant="outline">Personalizado</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setEditingRole(role);
                            setEditorOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!role.is_system && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeleteRole(role)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <RoleEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        role={editingRole}
      />

      <AlertDialog open={!!deleteRole} onOpenChange={() => setDeleteRole(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar rol?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará el rol "{deleteRole?.name}". Los usuarios con este rol perderán sus permisos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deleteRole.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}