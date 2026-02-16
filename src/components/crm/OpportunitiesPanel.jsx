import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, TrendingUp, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import { toast } from 'sonner';
import OpportunityPredictor from '@/components/ai/OpportunityPredictor';

const stageColors = {
  'Prospecto': 'bg-slate-100 text-slate-700',
  'Calificado': 'bg-blue-100 text-blue-700',
  'Propuesta': 'bg-purple-100 text-purple-700',
  'Negociación': 'bg-amber-100 text-amber-700',
  'Ganado': 'bg-emerald-100 text-emerald-700',
  'Perdido': 'bg-red-100 text-red-700'
};

export default function OpportunitiesPanel({ clientId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [predictingOpp, setPredictingOpp] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    value: '',
    probability: 50,
    stage: 'Prospecto',
    expected_close_date: '',
    product_type: '',
    source: 'Web',
    notes: ''
  });
  const queryClient = useQueryClient();

  const { data: opportunities = [] } = useQuery({
    queryKey: ['opportunities', clientId],
    queryFn: () => base44.entities.Opportunity.filter({ client_id: clientId }, '-created_date'),
    enabled: !!clientId
  });

  const { data: client } = useQuery({
    queryKey: ['client', clientId],
    queryFn: async () => {
      const clients = await base44.entities.Client.filter({ id: clientId });
      return clients[0];
    },
    enabled: !!clientId
  });

  const { data: allOpportunities = [] } = useQuery({
    queryKey: ['all-opportunities'],
    queryFn: () => base44.entities.Opportunity.list()
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editing) {
        return await base44.entities.Opportunity.update(editing.id, data);
      } else {
        return await base44.entities.Opportunity.create({ ...data, client_id: clientId });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      toast.success(editing ? 'Oportunidad actualizada' : 'Oportunidad creada');
      setDialogOpen(false);
      setEditing(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Opportunity.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      toast.success('Oportunidad eliminada');
    }
  });

  const handleSave = async () => {
    if (!formData.name || !formData.value) {
      toast.error('Nombre y valor son requeridos');
      return;
    }
    await saveMutation.mutateAsync({
      ...formData,
      value: parseFloat(formData.value)
    });
    setFormData({
      name: '',
      value: '',
      probability: 50,
      stage: 'Prospecto',
      expected_close_date: '',
      product_type: '',
      source: 'Web',
      notes: ''
    });
  };

  const handleEdit = (opp) => {
    setEditing(opp);
    setFormData({
      name: opp.name,
      value: opp.value,
      probability: opp.probability || 50,
      stage: opp.stage,
      expected_close_date: opp.expected_close_date || '',
      product_type: opp.product_type || '',
      source: opp.source || 'Web',
      notes: opp.notes || ''
    });
    setDialogOpen(true);
  };

  const totalValue = opportunities.reduce((sum, opp) => sum + (opp.value || 0), 0);
  const wonOpps = opportunities.filter(o => o.stage === 'Ganado');

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg dark:text-white">Oportunidades de Venta</CardTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Valor total: {formatCurrency(totalValue)}
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4 mr-1" />
          Nueva
        </Button>
      </CardHeader>
      <CardContent>
        {opportunities.length === 0 ? (
          <p className="text-slate-500 text-center py-8 text-sm">
            No hay oportunidades registradas
          </p>
        ) : (
          <div className="space-y-3">
            {opportunities.map((opp) => (
              <div key={opp.id} className="p-4 border rounded-lg dark:border-slate-700">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium dark:text-white">{opp.name}</h4>
                    <p className="text-lg font-bold text-emerald-600 mt-1">
                      {formatCurrency(opp.value)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => handleEdit(opp)}>
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(opp.id)}
                    >
                      <Trash2 className="h-3 w-3 text-red-500" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge className={stageColors[opp.stage]}>{opp.stage}</Badge>
                  {opp.source && <Badge variant="outline">{opp.source}</Badge>}
                  {opp.product_type && <Badge variant="outline">{opp.product_type}</Badge>}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Probabilidad</span>
                    <span className="font-medium">{opp.probability || 0}%</span>
                  </div>
                  <Progress value={opp.probability || 0} className="h-2" />
                </div>

                {opp.expected_close_date && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Cierre esperado: {formatDate(opp.expected_close_date)}
                  </p>
                )}

                {opp.notes && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{opp.notes}</p>
                )}

                {opp.stage !== 'Ganado' && opp.stage !== 'Perdido' && (
                  <div className="mt-3">
                    {predictingOpp?.id === opp.id ? (
                      <OpportunityPredictor 
                        opportunity={opp}
                        client={client}
                        allOpportunities={allOpportunities}
                      />
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => setPredictingOpp(opp)}
                      >
                        <Target className="h-3 w-3 mr-1" />
                        Predecir con IA
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar' : 'Nueva'} Oportunidad</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Nombre *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Crédito Automotriz - Cliente Premium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Valor estimado (MXN) *</Label>
                <Input
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                />
              </div>

              <div>
                <Label>Probabilidad (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.probability}
                  onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Etapa</Label>
                <Select
                  value={formData.stage}
                  onValueChange={(v) => setFormData({ ...formData, stage: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Prospecto">Prospecto</SelectItem>
                    <SelectItem value="Calificado">Calificado</SelectItem>
                    <SelectItem value="Propuesta">Propuesta</SelectItem>
                    <SelectItem value="Negociación">Negociación</SelectItem>
                    <SelectItem value="Ganado">Ganado</SelectItem>
                    <SelectItem value="Perdido">Perdido</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Fuente</Label>
                <Select
                  value={formData.source}
                  onValueChange={(v) => setFormData({ ...formData, source: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Referido">Referido</SelectItem>
                    <SelectItem value="Web">Web</SelectItem>
                    <SelectItem value="Llamada">Llamada</SelectItem>
                    <SelectItem value="Redes sociales">Redes sociales</SelectItem>
                    <SelectItem value="Evento">Evento</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo de producto</Label>
                <Input
                  value={formData.product_type}
                  onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                  placeholder="Ej: Crédito Personal"
                />
              </div>

              <div>
                <Label>Fecha esperada de cierre</Label>
                <Input
                  type="date"
                  value={formData.expected_close_date}
                  onChange={(e) => setFormData({ ...formData, expected_close_date: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Notas</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
              Guardar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}