import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Workflow, Edit, Trash2, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import WorkflowEditor from '@/components/workflows/WorkflowEditor';
import { toast } from 'sonner';

export default function WorkflowAdmin() {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState(null);
  const queryClient = useQueryClient();

  const { data: workflows = [] } = useQuery({
    queryKey: ['workflows'],
    queryFn: () => base44.entities.Workflow.list('-created_date')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Workflow.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success('Workflow actualizado');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Workflow.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success('Workflow eliminado');
    }
  });

  const toggleActive = async (workflow) => {
    await updateMutation.mutateAsync({
      id: workflow.id,
      data: { active: !workflow.active }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Workflows Automatizados</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Configura flujos de trabajo personalizados con automatización
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingWorkflow(null);
            setEditorOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Workflow
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id} className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Workflow className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-base dark:text-white">{workflow.name}</CardTitle>
                </div>
                <Switch
                  checked={workflow.active}
                  onCheckedChange={() => toggleActive(workflow)}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {workflow.description || 'Sin descripción'}
              </p>

              <div className="flex items-center gap-2">
                <Badge variant="outline">{workflow.entity_type}</Badge>
                <Badge className={workflow.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}>
                  {workflow.active ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>

              <div className="text-sm text-slate-500 dark:text-slate-400">
                <p>{workflow.stages?.length || 0} etapas</p>
                <p>{workflow.rules?.length || 0} reglas de automatización</p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingWorkflow(workflow);
                    setEditorOpen(true);
                  }}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (confirm('¿Eliminar este workflow?')) {
                      deleteMutation.mutate(workflow.id);
                    }
                  }}
                >
                  <Trash2 className="h-3 w-3 text-red-500" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {workflows.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Workflow className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No hay workflows configurados</p>
            <p className="text-sm text-slate-400 mt-1">Crea tu primer workflow automatizado</p>
          </div>
        )}
      </div>

      <WorkflowEditor
        open={editorOpen}
        onOpenChange={setEditorOpen}
        workflow={editingWorkflow}
      />
    </div>
  );
}