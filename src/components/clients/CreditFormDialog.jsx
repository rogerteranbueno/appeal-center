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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

const INITIAL_STATE = {
  product_type: 'Nuevo',
  financiera: '',
  amount: '',
  term_months: '',
  discount: '',
  cat: '',
  tasa: '',
  advisor_id: '',
  start_date: '',
  end_date: '',
  modality: 'Nómina',
  status: 'En Proceso'
};

export default function CreditFormDialog({ open, onOpenChange, credit, clientId, advisors = [], onSave }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (credit) {
      setFormData({
        product_type: credit.product_type || 'Nuevo',
        financiera: credit.financiera || '',
        amount: credit.amount || '',
        term_months: credit.term_months || '',
        discount: credit.discount || '',
        cat: credit.cat || '',
        tasa: credit.tasa || '',
        advisor_id: credit.advisor_id || '',
        start_date: credit.start_date || '',
        end_date: credit.end_date || '',
        modality: credit.modality || 'Nómina',
        status: credit.status || 'En Proceso'
      });
    } else {
      setFormData(INITIAL_STATE);
    }
  }, [credit, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const dataToSave = {
      ...formData,
      client_id: clientId,
      amount: formData.amount ? parseFloat(formData.amount) : null,
      term_months: formData.term_months ? parseInt(formData.term_months) : null,
      discount: formData.discount ? parseFloat(formData.discount) : null,
      cat: formData.cat ? parseFloat(formData.cat) : null,
      tasa: formData.tasa ? parseFloat(formData.tasa) : null,
      advisor_id: formData.advisor_id || null
    };
    
    await onSave(dataToSave);
    setSaving(false);
    onOpenChange(false);
  };

  // Opciones de producto según modalidad
  const getProductOptions = () => {
    if (formData.modality === 'Domiciliado') {
      return ['Nuevo', 'Renovación'];
    }
    return ['Nuevo', 'Compra', 'Renovación'];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{credit ? 'Editar Crédito' : 'Nuevo Crédito'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="modality">Modalidad</Label>
              <Select
                value={formData.modality}
                onValueChange={(value) => {
                  setFormData({
                    ...formData, 
                    modality: value,
                    product_type: value === 'Domiciliado' && formData.product_type === 'Compra' ? 'Nuevo' : formData.product_type
                  });
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nómina">Nómina</SelectItem>
                  <SelectItem value="Domiciliado">Domiciliado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="product_type">Producto</Label>
              <Select
                value={formData.product_type}
                onValueChange={(value) => setFormData({...formData, product_type: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getProductOptions().map(opt => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="financiera">Financiera</Label>
              <Input
                id="financiera"
                value={formData.financiera}
                onChange={(e) => setFormData({...formData, financiera: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="advisor_id">Asesor</Label>
              <Select
                value={formData.advisor_id}
                onValueChange={(value) => setFormData({...formData, advisor_id: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Seleccionar asesor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>Sin asignar</SelectItem>
                  {advisors.map(advisor => (
                    <SelectItem key={advisor.id} value={advisor.id}>
                      {advisor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="amount">Monto (MXN) *</Label>
              <Input
                id="amount"
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="term_months">Plazo (meses)</Label>
              <Input
                id="term_months"
                type="number"
                value={formData.term_months}
                onChange={(e) => setFormData({...formData, term_months: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="discount">Descuento (%)</Label>
              <Input
                id="discount"
                type="number"
                step="0.01"
                value={formData.discount}
                onChange={(e) => setFormData({...formData, discount: e.target.value})}
                className="mt-1"
              />
            </div>

            {formData.modality === 'Nómina' ? (
              <div>
                <Label htmlFor="cat">CAT (%)</Label>
                <Input
                  id="cat"
                  type="number"
                  step="0.01"
                  value={formData.cat}
                  onChange={(e) => setFormData({...formData, cat: e.target.value})}
                  className="mt-1"
                />
              </div>
            ) : (
              <div>
                <Label htmlFor="tasa">Tasa (%)</Label>
                <Input
                  id="tasa"
                  type="number"
                  step="0.01"
                  value={formData.tasa}
                  onChange={(e) => setFormData({...formData, tasa: e.target.value})}
                  className="mt-1"
                />
              </div>
            )}

            <div>
              <Label htmlFor="start_date">Fecha de inicio</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="end_date">Fecha de término</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="status">Estado</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({...formData, status: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="En espera de saldos">En espera de saldos</SelectItem>
                                  <SelectItem value="En Proceso">En Proceso</SelectItem>
                                  <SelectItem value="Autorizado">Autorizado</SelectItem>
                                  <SelectItem value="Cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {credit ? 'Guardar' : 'Agregar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}