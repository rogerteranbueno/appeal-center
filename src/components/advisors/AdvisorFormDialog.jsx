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
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const INITIAL_STATE = {
  name: '',
  birth_date: '',
  location: '',
  phone: '',
  email: '',
  bank_name: '',
  bank_account: '',
  active: true,
  is_coordinator: false,
  coordinator_id: ''
};

export default function AdvisorFormDialog({ open, onOpenChange, advisor, advisors = [], onSave }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [saving, setSaving] = useState(false);

  // Get coordinators for dropdown
  const coordinators = advisors.filter(a => a.is_coordinator && a.id !== advisor?.id);

  useEffect(() => {
    if (advisor) {
      setFormData({
        name: advisor.name || '',
        birth_date: advisor.birth_date || '',
        location: advisor.location || '',
        phone: advisor.phone || '',
        email: advisor.email || '',
        bank_name: advisor.bank_name || '',
        bank_account: advisor.bank_account || '',
        active: advisor.active !== false,
        is_coordinator: advisor.is_coordinator || false,
        coordinator_id: advisor.coordinator_id || ''
      });
    } else {
      setFormData(INITIAL_STATE);
    }
  }, [advisor, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // If is_coordinator is true, clear coordinator_id
    const dataToSave = { ...formData };
    if (dataToSave.is_coordinator) {
      dataToSave.coordinator_id = null;
    }
    
    await onSave(dataToSave);
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{advisor ? 'Editar Asesor' : 'Nuevo Asesor'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <Label htmlFor="name">Nombre completo *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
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
            <Label htmlFor="birth_date">Fecha de nacimiento</Label>
            <Input
              id="birth_date"
              type="date"
              value={formData.birth_date}
              onChange={(e) => setFormData({...formData, birth_date: e.target.value})}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="location">Ubicación / Sucursal</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bank_name">Banco (depósito comisiones)</Label>
              <Input
                id="bank_name"
                value={formData.bank_name}
                onChange={(e) => setFormData({...formData, bank_name: e.target.value})}
                className="mt-1"
                placeholder="Ej: BBVA, Banorte..."
              />
            </div>
            <div>
              <Label htmlFor="bank_account">Número de cuenta</Label>
              <Input
                id="bank_account"
                value={formData.bank_account}
                onChange={(e) => setFormData({...formData, bank_account: e.target.value})}
                className="mt-1"
                placeholder="Cuenta o CLABE"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="is_coordinator">Es Coordinador</Label>
            <Switch
              id="is_coordinator"
              checked={formData.is_coordinator}
              onCheckedChange={(checked) => setFormData({
                ...formData, 
                is_coordinator: checked,
                coordinator_id: checked ? '' : formData.coordinator_id
              })}
            />
          </div>

          {!formData.is_coordinator && coordinators.length > 0 && (
            <div>
              <Label htmlFor="coordinator">Coordinador asignado</Label>
              <Select 
                value={formData.coordinator_id || 'none'} 
                onValueChange={(v) => setFormData({...formData, coordinator_id: v === 'none' ? '' : v})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Sin coordinador (independiente)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin coordinador (independiente)</SelectItem>
                  {coordinators.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex items-center justify-between">
            <Label htmlFor="active">Activo</Label>
            <Switch
              id="active"
              checked={formData.active}
              onCheckedChange={(checked) => setFormData({...formData, active: checked})}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {advisor ? 'Guardar' : 'Crear'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}