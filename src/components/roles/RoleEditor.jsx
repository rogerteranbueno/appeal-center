import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Shield, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useAuditLog } from '@/components/audit/useAuditLog';

const ENTITIES = [
  { key: 'clients',        label: 'Clientes',        icon: '👤' },
  { key: 'credits',        label: 'Créditos',        icon: '💳' },
  { key: 'advisors',       label: 'Asesores',        icon: '🧑‍💼' },
  { key: 'tasks',          label: 'Tareas',          icon: '✅' },
  { key: 'documents',      label: 'Documentos',      icon: '📄' },
  { key: 'communications', label: 'Comunicaciones',  icon: '💬' },
  { key: 'opportunities',  label: 'Oportunidades',   icon: '🎯' },
  { key: 'workflows',      label: 'Workflows',       icon: '⚙️' },
  { key: 'users',          label: 'Usuarios',        icon: '🔐' },
];

const ACTIONS = [
  { key: 'view',   label: 'Ver',      headerClass: 'text-blue-600' },
  { key: 'create', label: 'Crear',    headerClass: 'text-emerald-600' },
  { key: 'edit',   label: 'Editar',   headerClass: 'text-amber-600' },
  { key: 'delete', label: 'Eliminar', headerClass: 'text-red-600' },
];

function initPerms() {
  const p = {};
  ENTITIES.forEach(e => { p[e.key] = { view: false, create: false, edit: false, delete: false }; });
  return p;
}

export default function RoleEditor({ open, onOpenChange, role }) {
  const [form, setForm] = useState({ name: '', description: '', permissions: initPerms(), is_system: false });
  const queryClient = useQueryClient();
  const { logChange } = useAuditLog();

  useEffect(() => {
    if (role) {
      setForm({
        name: role.name || '',
        description: role.description || '',
        permissions: { ...initPerms(), ...role.permissions },
        is_system: role.is_system || false
      });
    } else {
      setForm({ name: '', description: '', permissions: initPerms(), is_system: false });
    }
  }, [role, open]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (role) {
        await base44.entities.Role.update(role.id, data);
        await logChange('Role', role.id, 'update', role, data);
      } else {
        const nr = await base44.entities.Role.create(data);
        await logChange('Role', nr.id, 'create', null, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success(role ? 'Rol actualizado' : 'Rol creado');
      onOpenChange(false);
    }
  });

  const setPerm = (entity, action, val) => {
    setForm(f => ({
      ...f,
      permissions: { ...f.permissions, [entity]: { ...f.permissions[entity], [action]: val } }
    }));
  };

  const toggleAll = (entity, val) => {
    setForm(f => ({
      ...f,
      permissions: { ...f.permissions, [entity]: { view: val, create: val, edit: val, delete: val } }
    }));
  };

  const toggleColumn = (action, val) => {
    const updated = { ...form.permissions };
    ENTITIES.forEach(e => { updated[e.key] = { ...updated[e.key], [action]: val }; });
    setForm(f => ({ ...f, permissions: updated }));
  };

  const isRowAll = (entity) => ACTIONS.every(a => form.permissions[entity.key]?.[a.key]);
  const isColAll = (action) => ENTITIES.every(e => form.permissions[e.key]?.[action]);

  const handleSave = () => {
    if (!form.name.trim()) { toast.error('El nombre del rol es requerido'); return; }
    saveMutation.mutate(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            {role ? 'Editar Rol' : 'Nuevo Rol'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Name & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Nombre *</Label>
              <Input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Ej: Coordinador, Asesor Senior..."
                disabled={form.is_system}
                className="mt-1"
              />
              {form.is_system && <p className="text-xs text-slate-400 mt-1">Nombre bloqueado (rol de sistema)</p>}
            </div>
            <div>
              <Label>Descripción</Label>
              <Input
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Breve descripción del rol"
                className="mt-1"
              />
            </div>
          </div>

          {/* Permissions Matrix */}
          <div>
            <h3 className="text-sm font-semibold mb-3 dark:text-white">Matriz de Permisos</h3>
            <div className="overflow-x-auto rounded-lg border dark:border-slate-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b dark:border-slate-700">
                    <th className="text-left px-4 py-2 font-medium text-slate-600 dark:text-slate-400 w-40">Módulo</th>
                    {ACTIONS.map(a => (
                      <th key={a.key} className="px-3 py-2 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`font-medium text-xs ${a.headerClass}`}>{a.label}</span>
                          <button
                            onClick={() => toggleColumn(a.key, !isColAll(a.key))}
                            className="text-[10px] text-slate-400 hover:text-slate-600 underline"
                            title={`Marcar/desmarcar todos en ${a.label}`}
                          >
                            {isColAll(a.key) ? 'Quitar todos' : 'Marcar todos'}
                          </button>
                        </div>
                      </th>
                    ))}
                    <th className="px-3 py-2 text-center text-xs text-slate-400 font-medium">Todo</th>
                  </tr>
                </thead>
                <tbody>
                  {ENTITIES.map((entity, i) => {
                    const allRow = isRowAll(entity);
                    return (
                      <tr
                        key={entity.key}
                        className={`border-b dark:border-slate-700 transition-colors ${i % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-800/50'} hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10`}
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-700 dark:text-slate-300">
                          <span className="mr-2">{entity.icon}</span>{entity.label}
                        </td>
                        {ACTIONS.map(a => (
                          <td key={a.key} className="px-3 py-2.5 text-center">
                            <Switch
                              checked={form.permissions[entity.key]?.[a.key] || false}
                              onCheckedChange={val => setPerm(entity.key, a.key, val)}
                              className="scale-90"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-2.5 text-center">
                          <button
                            onClick={() => toggleAll(entity.key, !allRow)}
                            className={`h-6 w-6 rounded border-2 flex items-center justify-center mx-auto transition-colors ${allRow ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'}`}
                          >
                            {allRow && <Check className="h-3 w-3" />}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-700">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saveMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="h-4 w-4 mr-2" />
              {role ? 'Guardar cambios' : 'Crear Rol'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}