import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Phone, Mail, MessageCircle, Calendar as CalendarIcon, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { formatDate } from '@/components/utils/creditUtils';
import { toast } from 'sonner';

const typeIcons = {
  'Llamada': Phone,
  'Email': Mail,
  'WhatsApp': MessageCircle,
  'Reunión': CalendarIcon
};

const typeColors = {
  'Llamada': 'bg-blue-100 text-blue-700',
  'Email': 'bg-purple-100 text-purple-700',
  'WhatsApp': 'bg-green-100 text-green-700',
  'Reunión': 'bg-amber-100 text-amber-700',
  'SMS': 'bg-pink-100 text-pink-700',
  'Otro': 'bg-slate-100 text-slate-700'
};

const outcomeColors = {
  'Exitoso': 'bg-emerald-100 text-emerald-700',
  'Sin respuesta': 'bg-slate-100 text-slate-700',
  'Reagendar': 'bg-amber-100 text-amber-700',
  'No interesado': 'bg-red-100 text-red-700'
};

export default function CommunicationHistory({ clientId }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    type: 'Llamada',
    subject: '',
    notes: '',
    direction: 'Saliente',
    outcome: 'Exitoso',
    duration_minutes: '',
    next_action: '',
    next_action_date: ''
  });
  const queryClient = useQueryClient();

  const { data: communications = [] } = useQuery({
    queryKey: ['communications', clientId],
    queryFn: () => base44.entities.Communication.filter({ client_id: clientId }, '-created_date'),
    enabled: !!clientId
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editing) {
        return await base44.entities.Communication.update(editing.id, data);
      } else {
        return await base44.entities.Communication.create({ ...data, client_id: clientId });
      }
    },
    onSuccess: async (newComm) => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
      
      // Update client interaction count
      const client = await base44.entities.Client.filter({ id: clientId });
      if (client[0]) {
        await base44.entities.Client.update(clientId, {
          interaction_count: (client[0].interaction_count || 0) + 1,
          last_interaction_date: new Date().toISOString().split('T')[0]
        });
        
        // Track as interaction
        await base44.entities.ClientInteraction.create({
          client_id: clientId,
          interaction_type: newComm.type === 'Llamada' ? 'phone_call' : 'email',
          time_spent_minutes: newComm.duration_minutes || 0
        });
      }
      
      toast.success(editing ? 'Comunicación actualizada' : 'Comunicación registrada');
      setDialogOpen(false);
      setEditing(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Communication.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
      toast.success('Comunicación eliminada');
    }
  });

  const handleSave = async () => {
    if (!formData.subject) {
      toast.error('El asunto es requerido');
      return;
    }
    await saveMutation.mutateAsync(formData);
    setFormData({
      type: 'Llamada',
      subject: '',
      notes: '',
      direction: 'Saliente',
      outcome: 'Exitoso',
      duration_minutes: '',
      next_action: '',
      next_action_date: ''
    });
  };

  const handleEdit = (comm) => {
    setEditing(comm);
    setFormData({
      type: comm.type,
      subject: comm.subject,
      notes: comm.notes || '',
      direction: comm.direction,
      outcome: comm.outcome || 'Exitoso',
      duration_minutes: comm.duration_minutes || '',
      next_action: comm.next_action || '',
      next_action_date: comm.next_action_date || ''
    });
    setDialogOpen(true);
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg dark:text-white">Historial de Comunicaciones</CardTitle>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4 mr-1" />
          Registrar
        </Button>
      </CardHeader>
      <CardContent>
        {communications.length === 0 ? (
          <p className="text-slate-500 text-center py-8 text-sm">
            No hay comunicaciones registradas
          </p>
        ) : (
          <div className="space-y-3">
            {communications.map((comm) => {
              const Icon = typeIcons[comm.type] || MessageCircle;
              return (
                <div key={comm.id} className="p-4 border rounded-lg dark:border-slate-700">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${typeColors[comm.type]}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-medium dark:text-white">{comm.subject}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(comm.created_date)} • {comm.created_by}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(comm)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(comm.id)}
                      >
                        <Trash2 className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge className={typeColors[comm.type]}>{comm.type}</Badge>
                    <Badge variant="outline">{comm.direction}</Badge>
                    {comm.outcome && (
                      <Badge className={outcomeColors[comm.outcome]}>{comm.outcome}</Badge>
                    )}
                    {comm.duration_minutes && (
                      <Badge variant="outline">{comm.duration_minutes} min</Badge>
                    )}
                  </div>

                  {comm.notes && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{comm.notes}</p>
                  )}

                  {comm.next_action && (
                    <div className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 p-2 rounded">
                      <strong>Próxima acción:</strong> {comm.next_action}
                      {comm.next_action_date && ` - ${formatDate(comm.next_action_date)}`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar' : 'Registrar'} Comunicación</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) => setFormData({ ...formData, type: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Llamada">Llamada</SelectItem>
                    <SelectItem value="Email">Email</SelectItem>
                    <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                    <SelectItem value="Reunión">Reunión</SelectItem>
                    <SelectItem value="SMS">SMS</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Dirección</Label>
                <Select
                  value={formData.direction}
                  onValueChange={(v) => setFormData({ ...formData, direction: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Entrante">Entrante</SelectItem>
                    <SelectItem value="Saliente">Saliente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Asunto *</Label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Ej: Seguimiento sobre crédito"
              />
            </div>

            <div>
              <Label>Notas</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Detalles de la comunicación..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Resultado</Label>
                <Select
                  value={formData.outcome}
                  onValueChange={(v) => setFormData({ ...formData, outcome: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Exitoso">Exitoso</SelectItem>
                    <SelectItem value="Sin respuesta">Sin respuesta</SelectItem>
                    <SelectItem value="Reagendar">Reagendar</SelectItem>
                    <SelectItem value="No interesado">No interesado</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Duración (minutos)</Label>
                <Input
                  type="number"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Próxima acción</Label>
              <Input
                value={formData.next_action}
                onChange={(e) => setFormData({ ...formData, next_action: e.target.value })}
                placeholder="Ej: Enviar propuesta"
              />
            </div>

            <div>
              <Label>Fecha de próxima acción</Label>
              <Input
                type="date"
                value={formData.next_action_date}
                onChange={(e) => setFormData({ ...formData, next_action_date: e.target.value })}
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