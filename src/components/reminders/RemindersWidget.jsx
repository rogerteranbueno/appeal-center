import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Bell, 
  Plus, 
  Check, 
  Clock,
  AlertTriangle,
  Calendar,
  User,
  Pencil,
  Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/components/utils/creditUtils';

const priorityColors = {
  'Baja': 'bg-slate-100 text-slate-700',
  'Media': 'bg-amber-100 text-amber-700',
  'Alta': 'bg-red-100 text-red-700'
};

export default function RemindersWidget({ clientId, creditId, compact = false }) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [editingReminder, setEditingReminder] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    priority: 'Media'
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

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['reminders', clientId, creditId],
    queryFn: async () => {
      let all = await base44.entities.Reminder.list('-due_date');
      if (clientId) {
        all = all.filter(r => r.client_id === clientId);
      }
      if (creditId) {
        all = all.filter(r => r.credit_id === creditId);
      }
      return all;
    }
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Reminder.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Reminder.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] })
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Reminder.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reminders'] })
  });

  const handleCreate = async () => {
    if (editingReminder) {
      await updateMutation.mutateAsync({
        id: editingReminder.id,
        data: formData
      });
    } else {
      await createMutation.mutateAsync({
        ...formData,
        client_id: clientId || null,
        credit_id: creditId || null,
        assigned_to: currentUser?.email || null
      });
    }
    setDialogOpen(false);
    setEditingReminder(null);
    setFormData({ title: '', description: '', due_date: '', priority: 'Media' });
  };

  const handleEdit = (reminder) => {
    setEditingReminder(reminder);
    setFormData({
      title: reminder.title,
      description: reminder.description || '',
      due_date: reminder.due_date,
      priority: reminder.priority
    });
    setDialogOpen(true);
  };

  const handleDelete = async (reminderId) => {
    if (confirm('¿Eliminar este recordatorio?')) {
      await deleteMutation.mutateAsync(reminderId);
    }
  };

  const toggleComplete = async (reminder) => {
    await updateMutation.mutateAsync({
      id: reminder.id,
      data: { completed: !reminder.completed }
    });
  };

  const pendingReminders = reminders.filter(r => !r.completed);
  const isOverdue = (date) => new Date(date) < new Date();

  if (compact) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-500" />
            Recordatorios ({pendingReminders.length})
          </span>
          <Button variant="ghost" size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {pendingReminders.slice(0, 3).map(reminder => (
          <div 
            key={reminder.id}
            className={`text-xs p-2 rounded ${isOverdue(reminder.due_date) ? 'bg-red-50' : 'bg-slate-50'}`}
          >
            <div className="flex items-center gap-2">
              <Checkbox
                checked={reminder.completed}
                onCheckedChange={() => toggleComplete(reminder)}
              />
              <span className={reminder.completed ? 'line-through text-slate-400' : ''}>
                {reminder.title}
              </span>
            </div>
            <span className="text-slate-500 ml-6">{formatDate(reminder.due_date)}</span>
          </div>
        ))}

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Recordatorio</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Título</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Fecha</Label>
                <Input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Prioridad</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData({...formData, priority: v})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Baja">Baja</SelectItem>
                    <SelectItem value="Media">Media</SelectItem>
                    <SelectItem value="Alta">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Descripción</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreate} className="bg-emerald-600 hover:bg-emerald-700">
                Crear
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="h-5 w-5 text-amber-500" />
          Recordatorios
        </CardTitle>
        <Button size="sm" onClick={() => setDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-1" />
          Nuevo
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : reminders.length === 0 ? (
          <p className="text-slate-500 text-center py-6 text-sm">
            No hay recordatorios
          </p>
        ) : (
          <div className="space-y-3">
            {reminders.map(reminder => (
              <div 
                key={reminder.id}
                className={`group flex items-start gap-3 p-3 rounded-lg ${
                  reminder.completed 
                    ? 'bg-slate-50 dark:bg-slate-700' 
                    : isOverdue(reminder.due_date) 
                      ? 'bg-red-50 dark:bg-red-900/20' 
                      : 'bg-amber-50 dark:bg-amber-900/20'
                }`}
              >
                <Checkbox
                  checked={reminder.completed}
                  onCheckedChange={() => toggleComplete(reminder)}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${reminder.completed ? 'line-through text-slate-400' : ''}`}>
                        {reminder.title}
                      </span>
                      <Badge className={priorityColors[reminder.priority]}>
                        {reminder.priority}
                      </Badge>
                      {isOverdue(reminder.due_date) && !reminder.completed && (
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={() => handleEdit(reminder)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={() => handleDelete(reminder.id)}
                      >
                        <Trash2 className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                  </div>
                  {reminder.description && (
                    <p className="text-sm text-slate-500 mt-1">{reminder.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(reminder.due_date)}
                    </p>
                    {reminder.created_by && (
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {reminder.created_by}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingReminder ? 'Editar Recordatorio' : 'Nuevo Recordatorio'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Fecha</Label>
              <Input
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Prioridad</Label>
              <Select value={formData.priority} onValueChange={(v) => setFormData({...formData, priority: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Baja">Baja</SelectItem>
                  <SelectItem value="Media">Media</SelectItem>
                  <SelectItem value="Alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Descripción</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} className="bg-emerald-600 hover:bg-emerald-700">
              Crear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}