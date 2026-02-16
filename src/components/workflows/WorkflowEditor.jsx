import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function WorkflowEditor({ open, onOpenChange, workflow }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    entity_type: 'Credit',
    stages: [],
    rules: [],
    active: true
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    if (workflow) {
      setFormData({
        name: workflow.name || '',
        description: workflow.description || '',
        entity_type: workflow.entity_type || 'Credit',
        stages: workflow.stages || [],
        rules: workflow.rules || [],
        active: workflow.active !== false
      });
    } else {
      setFormData({
        name: '',
        description: '',
        entity_type: 'Credit',
        stages: [],
        rules: [],
        active: true
      });
    }
  }, [workflow, open]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (workflow) {
        return await base44.entities.Workflow.update(workflow.id, data);
      } else {
        return await base44.entities.Workflow.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success(workflow ? 'Workflow actualizado' : 'Workflow creado');
      onOpenChange(false);
    }
  });

  const addStage = () => {
    setFormData({
      ...formData,
      stages: [
        ...formData.stages,
        {
          id: `stage_${Date.now()}`,
          name: `Etapa ${formData.stages.length + 1}`,
          order: formData.stages.length,
          color: '#3b82f6',
          auto_tasks: [],
          required_documents: [],
          notifications: []
        }
      ]
    });
  };

  const removeStage = (index) => {
    setFormData({
      ...formData,
      stages: formData.stages.filter((_, i) => i !== index)
    });
  };

  const updateStage = (index, field, value) => {
    const newStages = [...formData.stages];
    newStages[index] = { ...newStages[index], [field]: value };
    setFormData({ ...formData, stages: newStages });
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast.error('El nombre es requerido');
      return;
    }
    await saveMutation.mutateAsync(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {workflow ? 'Editar Workflow' : 'Nuevo Workflow'}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="stages">Etapas ({formData.stages.length})</TabsTrigger>
            <TabsTrigger value="rules">Reglas ({formData.rules.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-4">
            <div>
              <Label>Nombre *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Workflow de Aprobación de Créditos"
              />
            </div>

            <div>
              <Label>Descripción</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descripción del workflow..."
                rows={3}
              />
            </div>

            <div>
              <Label>Aplica a</Label>
              <Select
                value={formData.entity_type}
                onValueChange={(value) => setFormData({ ...formData, entity_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Credit">Créditos</SelectItem>
                  <SelectItem value="Client">Clientes</SelectItem>
                  <SelectItem value="Task">Tareas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="stages" className="space-y-4">
            <Button onClick={addStage} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Agregar Etapa
            </Button>

            <div className="space-y-3">
              {formData.stages.map((stage, index) => (
                <div key={stage.id} className="p-4 border rounded-lg space-y-3 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <Input
                      value={stage.name}
                      onChange={(e) => updateStage(index, 'name', e.target.value)}
                      placeholder="Nombre de la etapa"
                      className="flex-1 mr-2"
                    />
                    <Input
                      type="color"
                      value={stage.color}
                      onChange={(e) => updateStage(index, 'color', e.target.value)}
                      className="w-20"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeStage(index)}
                      className="ml-2"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-slate-500 mb-1">Orden</p>
                      <Input
                        type="number"
                        value={stage.order}
                        onChange={(e) => updateStage(index, 'order', parseInt(e.target.value))}
                        className="h-8"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="rules" className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Las reglas de automatización se configurarán en futuras versiones
            </p>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
            <Save className="h-4 w-4 mr-2" />
            Guardar Workflow
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}