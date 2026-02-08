import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

const INITIAL_STATE = {
  nss_employee_id: '',
  email: '',
  password: '',
  platform: '',
  comments: ''
};

export default function AccessFormDialog({ open, onOpenChange, access, clientId, onSave }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (access) {
      setFormData({
        nss_employee_id: access.nss_employee_id || '',
        email: access.email || '',
        password: access.password || '',
        platform: access.platform || '',
        comments: access.comments || ''
      });
    } else {
      setFormData(INITIAL_STATE);
    }
  }, [access, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    await onSave({
      ...formData,
      client_id: clientId
    });
    
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{access ? 'Editar Acceso' : 'Nuevo Acceso'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="platform">Plataforma / Sistema</Label>
            <Input
              id="platform"
              value={formData.platform}
              onChange={(e) => setFormData({...formData, platform: e.target.value})}
              placeholder="Ej: IMSS, Infonavit, Banco..."
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="nss_employee_id">NSS / No. Empleado</Label>
            <Input
              id="nss_employee_id"
              value={formData.nss_employee_id}
              onChange={(e) => setFormData({...formData, nss_employee_id: e.target.value})}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="comments">Comentarios</Label>
            <Textarea
              id="comments"
              value={formData.comments}
              onChange={(e) => setFormData({...formData, comments: e.target.value})}
              className="mt-1"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {access ? 'Guardar' : 'Agregar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}