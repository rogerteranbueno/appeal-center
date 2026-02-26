import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText } from 'lucide-react';
import { formatDate } from '@/components/utils/creditUtils';

const actionTypeColors = {
  'En proceso': 'bg-blue-100 text-blue-800',
  'Se envió documentación': 'bg-purple-100 text-purple-800',
  'Se envió condicionante': 'bg-yellow-100 text-yellow-800',
  'En revisión': 'bg-amber-100 text-amber-800',
  'Autorizado': 'bg-emerald-100 text-emerald-800',
  'Dispersado': 'bg-green-100 text-green-800',
  'Cancelado': 'bg-red-100 text-red-800',
  'Comentarios': 'bg-slate-100 text-slate-800'
};

export default function BitacoraDialog({ open, onOpenChange, creditId }) {
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    action_type: 'En proceso',
    action_detail: ''
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['creditLogs', creditId],
    queryFn: async () => {
      const all = await base44.entities.CreditLog.filter({ credit_id: creditId }, '-created_date');
      return all;
    },
    enabled: !!creditId
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CreditLog.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creditLogs', creditId] });
      setFormOpen(false);
      setFormData({ action_type: 'En proceso', action_detail: '' });
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createMutation.mutateAsync({
      ...formData,
      credit_id: creditId,
      performed_by: currentUser?.email || 'Desconocido'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Bitácora de Control
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Button 
            size="sm" 
            onClick={() => setFormOpen(!formOpen)}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            {formOpen ? 'Cancelar' : 'Nueva Entrada'}
          </Button>

          {formOpen && (
            <form onSubmit={handleSubmit} className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-800 space-y-4">
              <div>
                <Label>Tipo de Acción</Label>
                <Select 
                  value={formData.action_type} 
                  onValueChange={(v) => setFormData({...formData, action_type: v})}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="En proceso">En proceso</SelectItem>
                    <SelectItem value="Se envió documentación">Se envió documentación</SelectItem>
                    <SelectItem value="Se envió condicionante">Se envió condicionante</SelectItem>
                    <SelectItem value="En revisión">En revisión</SelectItem>
                    <SelectItem value="Autorizado">Autorizado</SelectItem>
                    <SelectItem value="Dispersado">Dispersado</SelectItem>
                    <SelectItem value="Cancelado">Cancelado</SelectItem>
                    <SelectItem value="Comentarios">Comentarios</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Detalle</Label>
                <Textarea
                  value={formData.action_detail}
                  onChange={(e) => setFormData({...formData, action_detail: e.target.value})}
                  placeholder="Describe la acción realizada..."
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={createMutation.isPending}>
                  Guardar Entrada
                </Button>
              </div>
            </form>
          )}

          <ScrollArea className="h-[400px] border rounded-lg p-4 bg-white dark:bg-slate-900">
            {isLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
              </div>
            ) : logs.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No hay entradas en la bitácora</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log.id} className="border-l-4 border-l-blue-500 pl-4 py-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={actionTypeColors[log.action_type] || 'bg-slate-100'}>
                            {log.action_type}
                          </Badge>
                          <span className="text-xs text-slate-400">
                            {formatDate(log.created_date)}
                          </span>
                        </div>
                        {log.action_detail && (
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                            {log.action_detail}
                          </p>
                        )}
                        <p className="text-xs text-slate-400 mt-1">
                          Realizado por: {log.performed_by || log.created_by}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}