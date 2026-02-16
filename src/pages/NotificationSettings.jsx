import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Mail, Smartphone, Save, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function NotificationSettings() {
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    email_reminders: true,
    email_credit_changes: true,
    email_task_assignments: true,
    email_hot_leads: true,
    app_notifications: true,
    reminder_days_before: 1
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: preferences, isLoading } = useQuery({
    queryKey: ['notificationPreferences', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return null;
      const prefs = await base44.entities.NotificationPreferences.filter({ user_email: currentUser.email });
      return prefs[0] || null;
    },
    enabled: !!currentUser?.email
  });

  useEffect(() => {
    if (preferences) {
      setFormData({
        email_reminders: preferences.email_reminders !== false,
        email_credit_changes: preferences.email_credit_changes !== false,
        email_task_assignments: preferences.email_task_assignments !== false,
        email_hot_leads: preferences.email_hot_leads !== false,
        app_notifications: preferences.app_notifications !== false,
        reminder_days_before: preferences.reminder_days_before || 1
      });
    }
  }, [preferences]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (preferences) {
        return await base44.entities.NotificationPreferences.update(preferences.id, data);
      } else {
        return await base44.entities.NotificationPreferences.create({
          ...data,
          user_email: currentUser.email
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationPreferences'] });
      toast.success('Preferencias guardadas');
    }
  });

  const handleSave = async () => {
    await saveMutation.mutateAsync(formData);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Configuración de Notificaciones</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Personaliza cómo y cuándo recibir alertas</p>
      </div>

      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 dark:text-white">
            <Mail className="h-5 w-5 text-blue-600" />
            Notificaciones por Email
          </CardTitle>
          <CardDescription>Configura qué eventos te enviarán un correo electrónico</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email_reminders">Recordatorios próximos a vencer</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Te avisaremos cuando un recordatorio esté por vencer
              </p>
            </div>
            <Switch
              id="email_reminders"
              checked={formData.email_reminders}
              onCheckedChange={(checked) => setFormData({...formData, email_reminders: checked})}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email_credit_changes">Cambios de estado en créditos</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Notificaciones cuando un crédito cambie de estado
              </p>
            </div>
            <Switch
              id="email_credit_changes"
              checked={formData.email_credit_changes}
              onCheckedChange={(checked) => setFormData({...formData, email_credit_changes: checked})}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email_task_assignments">Asignación de tareas</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Te avisaremos cuando te asignen un recordatorio o tarea
              </p>
            </div>
            <Switch
              id="email_task_assignments"
              checked={formData.email_task_assignments}
              onCheckedChange={(checked) => setFormData({...formData, email_task_assignments: checked})}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email_hot_leads">Leads calientes detectados</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Alertas cuando el sistema identifique un lead de alta prioridad
              </p>
            </div>
            <Switch
              id="email_hot_leads"
              checked={formData.email_hot_leads}
              onCheckedChange={(checked) => setFormData({...formData, email_hot_leads: checked})}
            />
          </div>

          <div className="pt-4 border-t dark:border-slate-700">
            <Label htmlFor="reminder_days">Anticipación para recordatorios (días)</Label>
            <Input
              id="reminder_days"
              type="number"
              min="0"
              max="7"
              value={formData.reminder_days_before}
              onChange={(e) => setFormData({...formData, reminder_days_before: parseInt(e.target.value) || 0})}
              className="mt-1 w-32"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Recibirás un email {formData.reminder_days_before} día(s) antes
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 dark:text-white">
            <Smartphone className="h-5 w-5 text-purple-600" />
            Notificaciones en la Aplicación
          </CardTitle>
          <CardDescription>Alertas que verás dentro del portal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="app_notifications">Mostrar notificaciones en la app</Label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Desactiva para no recibir notificaciones in-app
              </p>
            </div>
            <Switch
              id="app_notifications"
              checked={formData.app_notifications}
              onCheckedChange={(checked) => setFormData({...formData, app_notifications: checked})}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          {saveMutation.isPending ? (
            <>Guardando...</>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Guardar Preferencias
            </>
          )}
        </Button>
      </div>
    </div>
  );
}