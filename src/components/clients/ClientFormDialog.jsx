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
import { Loader2, AlertTriangle, UserCheck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { usePermissions } from '@/components/permissions/usePermissions';

const INITIAL_STATE = {
  full_name: '',
  birth_date: '',
  phone: '',
  rfc: '',
  curp: '',
  bank: '',
  convenio: '',
  income: '',
  income_frequency: 'Quincenal',
  classification: 'Regular',
  advisor_id: '',
  notes: ''
};

export default function ClientFormDialog({ open, onOpenChange, client, advisors = [], onSave, allClients = [] }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [saving, setSaving] = useState(false);
  const [duplicateClient, setDuplicateClient] = useState(null);
  const { isAsesor, currentUser } = usePermissions();

  // Check for duplicate CURP
  const handleCurpChange = (value) => {
    const curp = value.toUpperCase();
    setFormData({...formData, curp});
    if (curp.length >= 10) {
      const found = allClients.find(c => c.curp === curp && c.id !== client?.id);
      setDuplicateClient(found || null);
    } else {
      setDuplicateClient(null);
    }
  };

  useEffect(() => {
    setDuplicateClient(null);
    if (client) {
      setFormData({
        full_name: client.full_name || '',
        birth_date: client.birth_date || '',
        phone: client.phone || '',
        rfc: client.rfc || '',
        curp: client.curp || '',
        bank: client.bank || '',
        convenio: client.convenio || '',
        income: client.income || '',
        income_frequency: client.income_frequency || 'Quincenal',
        classification: client.classification || 'Regular',
        advisor_id: client.advisor_id || '',
        notes: client.notes || ''
      });
    } else {
      // Si es Asesor, pre-seleccionar su propio registro
      if (isAsesor && currentUser && advisors.length > 0) {
        const myAdvisor = advisors.find(
          a => a.email === currentUser.email || a.name === currentUser.full_name
        );
        setFormData({ ...INITIAL_STATE, advisor_id: myAdvisor?.id || '' });
      } else {
        setFormData(INITIAL_STATE);
      }
    }
  }, [client, open, isAsesor, currentUser, advisors]);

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
              <Label htmlFor="rfc">No. Empleado / RFC</Label>
              <Input
                id="rfc"
                value={formData.rfc}
                onChange={(e) => setFormData({...formData, rfc: e.target.value.toUpperCase()})}
                maxLength={18}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="curp">CURP</Label>
              <Input
                id="curp"
                value={formData.curp}
                onChange={(e) => handleCurpChange(e.target.value)}
                maxLength={18}
                className={`mt-1 ${duplicateClient ? 'border-amber-500 focus-visible:ring-amber-500' : ''}`}
              />
              {duplicateClient && (
                <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <p className="font-medium text-amber-800">¡Cliente ya registrado con esta CURP!</p>
                      <div className="flex items-center gap-2 mt-1">
                        <UserCheck className="h-4 w-4 text-amber-600" />
                        <Link
                          to={createPageUrl(`ClientDetail?id=${duplicateClient.id}`)}
                          onClick={() => onOpenChange(false)}
                          className="text-emerald-700 font-semibold hover:underline"
                        >
                          {duplicateClient.full_name}
                        </Link>
                        <span className="text-amber-700">— {duplicateClient.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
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
              {isAsesor ? (
                <div className="mt-1 flex h-9 w-full rounded-md border border-input bg-slate-50 px-3 py-1 text-sm items-center text-slate-600">
                  {advisors.find(a => a.id === formData.advisor_id)?.name || currentUser?.full_name || 'Tu nombre'}
                </div>
              ) : (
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
              )}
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