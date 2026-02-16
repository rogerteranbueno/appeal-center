import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { useAuditLog } from '@/components/audit/useAuditLog';

const ENTITIES = [
  { key: 'clients', label: 'Clientes', description: 'Gestión de clientes' },
  { key: 'credits', label: 'Créditos', description: 'Gestión de créditos' },
  { key: 'advisors', label: 'Asesores', description: 'Gestión de asesores' },
  { key: 'tasks', label: 'Tareas', description: 'Gestión de tareas' },
  { key: 'documents', label: 'Documentos', description: 'Gestión de documentos' },
  { key: 'workflows', label: 'Workflows', description: 'Configuración de workflows' },
  { key: 'communications', label: 'Comunicaciones', description: 'Historial de comunicaciones' },
  { key: 'opportunities', label: 'Oportunidades', description: 'Oportunidades de venta' },
  { key: 'users', label: 'Usuarios', description: 'Administración de usuarios' }
];

const ACTIONS = [
  { key: 'view', label: 'Ver', color: 'text-blue-600' },
  { key: 'create', label: 'Crear', color: 'text-emerald-600' },
  { key: 'edit', label: 'Editar', color: 'text-amber-600' },
  { key: 'delete', label: 'Eliminar', color: 'text-red-600' }
];

export default function RoleEditor({ open, onOpenChange, role }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: {},
    is_system: false
  });
  const queryClient = useQueryClient();
  const { logChange } = useAuditLog();

  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name || '',
        description: role.description || '',
        permissions: role.permissions || {},
        is_system: role.is_system || false
      });
    } else {
      // Inicializar con permisos vacíos
      const initialPermissions = {};
      ENTITIES.forEach(entity => {
        initialPermissions[entity.key] = {
          view: false,
          create: false,
          edit: false,
          delete: false
        };
      });
      setFormData({
        name: '',
        description: '',
        permissions: initialPermissions,
        is_system: false
      });
    }
  }, [role, open]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (role) {
        const result = await base44.entities.Role.update(role.id, data);
        await logChange('Role', role.id, 'update', role, data);
        return result;
      } else {
        const newRole = await base44.entities.Role.create(data);
        await logChange('Role', newRole.id, 'create', null, data);
        return newRole;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success(role ? 'Rol actualizado' : 'Rol creado');
      onOpenChange(false);
    }
  });

  const handlePermissionChange = (entity, action, value) => {
    setFormData({
      ...formData,
      permissions: {
        ...formData.permissions,
        [entity]: {
          ...formData.permissions[entity],
          [action]: value
        }
      }
    });
  };

  const toggleAllForEntity = (entity, value) => {
    setFormData({
      ...formData,
      permissions: {
        ...formData.permissions,
        [entity]: {
          view: value,
          create: value,
          edit: value,
          delete: value
        }
      }
    });
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast.error('El nombre del rol es requerido');
      return;
    }
    await saveMutation.mutateAsync(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            {role ? 'Editar Rol' : 'Nuevo Rol'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nombre del Rol *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Coordinador, Asesor Senior"
                disabled={formData.is_system}
              />
            </div>
            <div>
              <Label>Descripción</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descripción breve del rol"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold dark:text-white">Permisos por Entidad</h3>
            
            {ENTITIES.map((entity) => {
              const entityPerms = formData.permissions[entity.key] || {};
              const allEnabled = ACTIONS.every(action => entityPerms[action.key]);
              
              return (
                <Card key={entity.key} className="border-0 shadow-sm dark:bg-slate-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm dark:text-white">{entity.label}</CardTitle>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {entity.description}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleAllForEntity(entity.key, !allEnabled)}
                      >
                        {allEnabled ? 'Desmarcar todo' : 'Marcar todo'}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-4">
                      {ACTIONS.map((action) => (
                        <div key={action.key} className="flex items-center gap-2">
                          <Switch
                            checked={entityPerms[action.key] || false}
                            onCheckedChange={(checked) => 
                              handlePermissionChange(entity.key, action.key, checked)
                            }
                          />
                          <span className={`text-sm ${action.color}`}>
                            {action.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={saveMutation.isPending}
            >
              <Save className="h-4 w-4 mr-2" />
              {role ? 'Actualizar Rol' : 'Crear Rol'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}