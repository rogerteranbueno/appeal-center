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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const INITIAL_STATE = {
  full_name: '',
  birth_date: '',
  phone: '',
  rfc: '',
  curp: '',
  employee_number: '',
  bank: '',
  convenio: '',
  income: '',
  income_frequency: 'Quincenal',
  classification: 'Regular',
  advisor_id: '',
  notes: ''
};

export default function ClientFormDialog({ open, onOpenChange, client, advisors = [], clients = [], onSave }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [saving, setSaving] = useState(false);
  const [duplicateClient, setDuplicateClient] = useState(null);

  useEffect(() => {
    if (client) {
      setFormData({
        full_name: client.full_name || '',
        birth_date: client.birth_date || '',
        phone: client.phone || '',
        rfc: client.rfc || '',
        curp: client.curp || '',
        employee_number: client.employee_number || '',
        bank: client.bank || '',
        convenio: client.convenio || '',
        income: client.income || '',
        income_frequency: client.income_frequency || 'Quincenal',
        classification: client.classification || 'Regular',
        advisor_id: client.advisor_id || '',
        notes: client.notes || ''
      });
    } else {
      setFormData(INITIAL_STATE);
    }
    setDuplicateClient(null);
  }, [client, open]);

  // Check for duplicate CURP
  const handleCurpChange = (value) => {
    const curp = value.toUpperCase();
    setFormData({ ...formData, curp });
    if (curp.length >= 10) {
      const found = clients.find(c => c.curp === curp && c.id !== client?.id);
      setDuplicateClient(found || null);
    } else {
      setDuplicateClient(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const dataToSave = {
      ...formData,
      income: formData.income ? parseFloat(formData.income) : null
    };
    
    try {
      await onSave(dataToSave);
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving client:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{client ? 'Editar Cliente' : 'Nuevo Cliente'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Duplicate CURP warning */}
          {duplicateClient && (
            <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-800">CURP ya registrada</p>
                <p className="text-sm text-amber-700">Ya existe un cliente con esta CURP:</p>
                <div className="mt-2 p-2 bg-white rounded border border-amber-200 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{duplicateClient.full_name}</p>
                    <p className="text-xs text-slate-500">{duplicateClient.phone}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="border-amber-400 text-amber-700"
                    onClick={() => { onOpenChange(false); }}
                  >
                    Usar este cliente
                  </Button>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="full_name">Nombre completo *</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="phone">Teléfono *</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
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
              <Label htmlFor="rfc">RFC</Label>
              <Input
                id="rfc"
                value={formData.rfc}
                onChange={(e) => setFormData({...formData, rfc: e.target.value.toUpperCase()})}
                maxLength={13}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="employee_number">No. Empleado</Label>
              <Input
                id="employee_number"
                value={formData.employee_number}
                onChange={(e) => setFormData({...formData, employee_number: e.target.value})}
                className="mt-1"
                placeholder="Número de empleado"
              />
            </div>

            <div>
              <Label htmlFor="curp">CURP</Label>
              <Input
                id="curp"
                value={formData.curp}
                onChange={(e) => handleCurpChange(e.target.value)}
                maxLength={18}
                className={`mt-1 ${duplicateClient ? 'border-amber-400 focus-visible:ring-amber-400' : ''}`}
              />
            </div>

            <div>
              <Label htmlFor="bank">Banco</Label>
              <Input
                id="bank"
                value={formData.bank}
                onChange={(e) => setFormData({...formData, bank: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="convenio">Convenio</Label>
              <Input
                id="convenio"
                value={formData.convenio}
                onChange={(e) => setFormData({...formData, convenio: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="income">Ingreso (MXN)</Label>
              <Input
                id="income"
                type="number"
                value={formData.income}
                onChange={(e) => setFormData({...formData, income: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="income_frequency">Frecuencia de ingreso</Label>
              <Select
                value={formData.income_frequency}
                onValueChange={(value) => setFormData({...formData, income_frequency: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  
                  <SelectItem value="Catorcenal">Catorcenal</SelectItem>
                  <SelectItem value="Quincenal">Quincenal</SelectItem>
                  <SelectItem value="Mensual">Mensual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="classification">Clasificación</Label>
              <Select
                value={formData.classification}
                onValueChange={(value) => setFormData({...formData, classification: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nuevo">Nuevo</SelectItem>
                  <SelectItem value="VIP">VIP</SelectItem>
                  <SelectItem value="Regular">Regular</SelectItem>
                  <SelectItem value="Blacklist">Blacklist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="advisor_id">Asesor que refirió</Label>
              <Select
                value={formData.advisor_id || 'none'}
                onValueChange={(v) => setFormData({...formData, advisor_id: v === 'none' ? '' : v})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Sin asesor asignado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sin asesor</SelectItem>
                  {advisors.map(a => (
                    <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="mt-1"
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {client ? 'Guardar cambios' : 'Crear cliente'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}