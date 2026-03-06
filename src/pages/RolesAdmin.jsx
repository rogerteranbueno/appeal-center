import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, Plus, Edit, Trash2, Users, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import RoleEditor from '@/components/roles/RoleEditor';
import { toast } from 'sonner';

const ACTIONS = ['view', 'create', 'edit', 'delete'];
const ACTION_LABELS = { view: 'Ver', create: 'Crear', edit: 'Editar', delete: 'Eliminar' };
const ENTITY_LABELS = {
  clients: 'Clientes', credits: 'Créditos', advisors: 'Asesores', tasks: 'Tareas',
  documents: 'Documentos', communications: 'Comunicaciones', opportunities: 'Oportunidades',
  workflows: 'Workflows', users: 'Usuarios'
};

const ROLE_COLORS = {
  Administrador: 'bg-purple-100 text-purple-700 border-purple-200',
  Coordinador:   'bg-emerald-100 text-emerald-700 border-emerald-200',
  Asesor:        'bg-amber-100 text-amber-700 border-amber-200',
  Editor:        'bg-blue-100 text-blue-700 border-blue-200',
  Visualizador:  'bg-slate-100 text-slate-700 border-slate-200',
};

const DEFAULT_ROLES = [
  {
    name: 'Administrador', description: 'Acceso completo a todas las secciones', is_system: true,
    permissions: Object.fromEntries(Object.keys(ENTITY_LABELS).map(k => [k, { view: true, create: true, edit: true, delete: true }]))
  },
  {
    name: 'Coordinador', description: 'Coordinador de equipo con acceso operativo amplio', is_system: false,
    permissions: {
      clients:        { view: true,  create: true,  edit: true,  delete: false },
      credits:        { view: true,  create: true,  edit: true,  delete: false },
      advisors:       { view: true,  create: false, edit: false, delete: false },
      tasks:          { view: true,  create: true,  edit: true,  delete: true  },
      documents:      { view: true,  create: true,  edit: true,  delete: false },
      communications: { view: true,  create: true,  edit: true,  delete: false },
      opportunities:  { view: true,  create: true,  edit: true,  delete: false },
      workflows:      { view: true,  create: false, edit: false, delete: false },
      users:          { view: true,  create: false, edit: false, delete: false },
    }
  },
  {
    name: 'Asesor', description: 'Asesor de créditos con acceso a clientes y trámites', is_system: false,
    permissions: {
      clients:        { view: true,  create: true,  edit: true,  delete: false },
      credits:        { view: true,  create: true,  edit: true,  delete: false },
      advisors:       { view: true,  create: false, edit: false, delete: false },
      tasks:          { view: true,  create: true,  edit: true,  delete: false },
      documents:      { view: true,  create: true,  edit: false, delete: false },
      communications: { view: true,  create: true,  edit: true,  delete: false },
      opportunities:  { view: true,  create: true,  edit: true,  delete: false },
      workflows:      { view: false, create: false, edit: false, delete: false },
      users:          { view: false, create: false, edit: false, delete: false },
    }
  },
  {
    name: 'Editor', description: 'Puede ver, crear y editar registros, sin eliminar', is_system: true,
    permissions: {
      clients:        { view: true,  create: true,  edit: true,  delete: false },
      credits:        { view: true,  create: true,  edit: true,  delete: false },
      advisors:       { view: true,  create: true,  edit: true,  delete: false },
      tasks:          { view: true,  create: true,  edit: true,  delete: false },
      documents:      { view: true,  create: true,  edit: true,  delete: false },
      communications: { view: true,  create: true,  edit: true,  delete: false },
      opportunities:  { view: true,  create: true,  edit: true,  delete: false },
      workflows:      { view: true,  create: false, edit: false, delete: false },
      users:          { view: false, create: false, edit: false, delete: false },
    }
  },
  {
    name: 'Visualizador', description: 'Solo lectura, sin crear ni modificar', is_system: true,
    permissions: Object.fromEntries(Object.keys(ENTITY_LABELS).map(k => [k, { view: k !== 'users' && k !== 'workflows', create: false, edit: false, delete: false }]))
  },
];

function PermissionDot({ active }) {
  return active
    ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
    : <XCircle className="h-3.5 w-3.5 text-slate-200 dark:text-slate-700" />;
}

export default function RolesAdmin() {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [deleteRole, setDeleteRole] = useState(null);
  const [expandedRole, setExpandedRole] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const queryClient = useQueryClient();

  const { data: roles = [], isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list('-created_date')
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list()
  });

  useEffect(() => {
    if (!rolesLoading && roles.length === 0 && !seeding) {
      setSeeding(true);
      const seed = async () => {
        for (const r of DEFAULT_ROLES) await base44.entities.Role.create(r);
        queryClient.invalidateQueries({ queryKey: ['roles'] });
        setSeeding(false);
      };
      seed();
    }
  }, [rolesLoading, roles.length]);

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Role.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Rol eliminado');
      setDeleteRole(null);
    }
  });

  const usersWithRole = (roleName) => users.filter(u => u.role === roleName).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Roles y Permisos</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Define qué puede hacer cada tipo de usuario en el portal</p>
        </div>
        <Button onClick={() => { setEditingRole(null); setEditorOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700 self-start sm:self-auto">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Rol
        </Button>
      </div>

      {/* Roles grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {roles.map(role => {
          const isExpanded = expandedRole === role.id;
          const colorClass = ROLE_COLORS[role.name] || 'bg-slate-100 text-slate-700 border-slate-200';
          const uc = usersWithRole(role.name);
          const totalPerms = role.permissions
            ? Object.values(role.permissions).reduce((s, e) => s + Object.values(e || {}).filter(Boolean).length, 0)
            : 0;

          return (
            <Card key={role.id} className="border-0 shadow-sm dark:bg-slate-800 overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
                        {role.name}
                      </span>
                      {role.is_system && (
                        <Badge variant="outline" className="text-[10px] py-0">Sistema</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{role.description}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setEditingRole(role); setEditorOpen(true); }}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    {!role.is_system && (
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setDeleteRole(role)}>
                        <Trash2 className="h-3.5 w-3.5 text-red-400" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    <span>{uc} {uc === 1 ? 'usuario' : 'usuarios'}</span>
                  </div>
                  <div className="text-xs text-slate-400">·</div>
                  <div className="text-xs text-slate-500">{totalPerms} permisos activos</div>
                </div>
              </CardHeader>

              {/* Permission preview */}
              <CardContent className="pt-0 pb-3">
                <button
                  onClick={() => setExpandedRole(isExpanded ? null : role.id)}
                  className="w-full flex items-center justify-between text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 py-1 transition-colors"
                >
                  <span>{isExpanded ? 'Ocultar permisos' : 'Ver permisos'}</span>
                  <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </button>

                {isExpanded && role.permissions && (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr>
                          <th className="text-left py-1 text-slate-400 font-normal w-28">Módulo</th>
                          {ACTIONS.map(a => (
                            <th key={a} className="text-center py-1 text-slate-400 font-normal px-1">{ACTION_LABELS[a]}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(ENTITY_LABELS).map(([key, label]) => (
                          <tr key={key} className="border-t dark:border-slate-700/50">
                            <td className="py-1 text-slate-600 dark:text-slate-400">{label}</td>
                            {ACTIONS.map(a => (
                              <td key={a} className="text-center py-1">
                                <PermissionDot active={role.permissions[key]?.[a]} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <RoleEditor open={editorOpen} onOpenChange={setEditorOpen} role={editingRole} />

      <AlertDialog open={!!deleteRole} onOpenChange={() => setDeleteRole(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar rol?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará el rol "<strong>{deleteRole?.name}</strong>". Los usuarios con este rol perderán sus permisos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(deleteRole.id)} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}