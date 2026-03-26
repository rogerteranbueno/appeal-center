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
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const INITIAL_STATE = {
  sales_channel: 'Casa',
  product_type: 'Nuevo',
  financiera: '',
  amount: '',
  term_months: '',
  payment_frequency: 'Mensual',
  discount: '',
  cat: '',
  tasa: '',
  advisor_id: '',
  start_date: '',
  authorized_date: '',
  modality: 'Nómina',
  status: 'En Proceso',
  guia: false,
  pantallazo: false,
  cfdi: false,
  commission_amount: '',
};

export default function CreditFormDialog({ open, onOpenChange, credit, clientId, advisors = [], onSave }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [saving, setSaving] = useState(false);

  const { data: commissionRates = [] } = useQuery({
    queryKey: ['commission_rates'],
    queryFn: () => base44.entities.CommissionRate.list('financiera')
  });

  const calcAutoCommission = (data) => {
    if (!data.financiera || !data.amount) return null;
    const amount = parseFloat(data.amount);
    const cat = parseFloat(data.cat) || null;
    const plazo = parseInt(data.term_months) || null;

    // Buscar tarifa que coincida con financiera, plazo y rango CAT
    const match = commissionRates.find(r => {
      if (r.financiera?.toUpperCase() !== data.financiera?.toUpperCase()) return false;
      if (r.plazo_meses && plazo && r.plazo_meses !== plazo) return false;
      if (cat != null) {
        if (r.cat_min != null && cat < r.cat_min) return false;
        if (r.cat_max != null && cat > r.cat_max) return false;
      }
      return true;
    });

    if (!match) return null;
    return (amount * match.commission_pct) / 100;
  };

  useEffect(() => {
    if (credit) {
      setFormData({
        sales_channel: credit.sales_channel || 'Casa',
        product_type: credit.product_type || 'Nuevo',
        financiera: credit.financiera || '',
        amount: credit.amount || '',
        term_months: credit.term_months || '',
        payment_frequency: credit.payment_frequency || 'Mensual',
        discount: credit.discount || '',
        cat: credit.cat || '',
        tasa: credit.tasa || '',
        advisor_id: credit.advisor_id || '',
        start_date: credit.start_date || '',
        authorized_date: credit.authorized_date || '',
        modality: credit.modality || 'Nómina',
        status: credit.status || 'En Proceso',
        guia: credit.guia || false,
        pantallazo: credit.pantallazo || false,
        cfdi: credit.cfdi || false,
        commission_amount: credit.commission_amount || '',
      });
    } else {
      setFormData(INITIAL_STATE);
    }
  }, [credit, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const autoCommission = calcAutoCommission(formData);
    // Si el usuario capturó comisión manual, usar esa. Si no, usar la calculada automáticamente.
    const manualCommission = formData.commission_amount !== '' && formData.commission_amount != null
      ? parseFloat(formData.commission_amount)
      : null;
    const dataToSave = {
      ...formData,
      client_id: clientId,
      amount: formData.amount ? parseFloat(formData.amount) : null,
      term_months: formData.term_months ? parseInt(formData.term_months) : null,
      discount: formData.discount ? parseFloat(formData.discount) : null,
      cat: formData.cat ? parseFloat(formData.cat) : null,
      tasa: formData.tasa ? parseFloat(formData.tasa) : null,
      advisor_id: formData.advisor_id || null,
      guia: formData.guia,
      pantallazo: formData.pantallazo,
      cfdi: formData.cfdi,
      commission_amount: manualCommission ?? autoCommission ?? null,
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
              <Label htmlFor="sales_channel">Canal de venta</Label>
              <Select
                value={formData.sales_channel}
                onValueChange={(value) => setFormData({...formData, sales_channel: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Casa">Casa</SelectItem>
                  <SelectItem value="Asesores">Asesores</SelectItem>
                  <SelectItem value="Fuerza de Venta">Fuerza de Venta</SelectItem>
                </SelectContent>
              </Select>
            </div>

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
                value={formData.advisor_id || '__none__'}
                onValueChange={(value) => setFormData({...formData, advisor_id: value === '__none__' ? '' : value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Seleccionar asesor..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">— Sin asesor —</SelectItem>
                  {[...advisors].sort((a,b) => a.name.localeCompare(b.name)).map(advisor => (
                    <SelectItem key={advisor.id} value={advisor.id}>{advisor.name}</SelectItem>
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
              <Label htmlFor="payment_frequency">Frecuencia de pago</Label>
              <Select
                value={formData.payment_frequency}
                onValueChange={(value) => setFormData({...formData, payment_frequency: value})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mensual">Mensual</SelectItem>
                  <SelectItem value="Quincenal">Quincenal</SelectItem>
                  <SelectItem value="Catorcenal">Catorcenal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="discount">Descuento ($)</Label>
              <Input
                id="discount"
                type="number"
                step="0.01"
                value={formData.discount}
                onChange={(e) => setFormData({...formData, discount: e.target.value})}
                className="mt-1"
                placeholder="Monto en pesos"
              />
            </div>

            <div>
              <Label>CAT / Tasa (%)</Label>
              <div className="flex gap-2 mt-1">
                <Select
                  value={formData._catTasaTipo || (formData.cat ? 'cat' : formData.tasa ? 'tasa' : 'cat')}
                  onValueChange={(val) => setFormData({...formData, _catTasaTipo: val})}
                >
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cat">CAT</SelectItem>
                    <SelectItem value="tasa">Tasa</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="%"
                  value={(formData._catTasaTipo || (formData.cat ? 'cat' : 'tasa')) === 'tasa' ? formData.tasa : formData.cat}
                  onChange={(e) => {
                    const tipo = formData._catTasaTipo || (formData.cat ? 'cat' : 'tasa');
                    if (tipo === 'tasa') {
                      setFormData({...formData, tasa: e.target.value, cat: ''});
                    } else {
                      setFormData({...formData, cat: e.target.value, tasa: ''});
                    }
                  }}
                  className="flex-1"
                />
              </div>
            </div>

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
              <Label htmlFor="authorized_date">Fecha de autorización</Label>
              <Input
                id="authorized_date"
                type="date"
                value={formData.authorized_date}
                onChange={(e) => setFormData({...formData, authorized_date: e.target.value})}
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
                  <SelectItem value="Iniciado">Iniciado</SelectItem>
                  <SelectItem value="En espera de saldos">En espera de saldos</SelectItem>
                  <SelectItem value="En Proceso">En Proceso</SelectItem>
                  <SelectItem value="Enviado">Enviado</SelectItem>
                  <SelectItem value="Autorizado">Autorizado</SelectItem>
                  <SelectItem value="Activo">Activo (crédito existente)</SelectItem>
                  <SelectItem value="Cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Comisión */}
          <div className="border-t pt-4 space-y-3">
            {(() => {
              const auto = calcAutoCommission(formData);
              return auto != null ? (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-lg px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
                  <span className="font-semibold">Comisión calculada (tabla de tarifas):</span> ${auto.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                  {formData.commission_amount === '' && <span className="ml-2 text-xs opacity-70">— se usará esta si no capturas monto manual</span>}
                </div>
              ) : null;
            })()}
            <div>
              <Label htmlFor="commission_amount">Comisión (MXN) — captura manual</Label>
              <Input
                id="commission_amount"
                type="number"
                step="0.01"
                value={formData.commission_amount}
                onChange={e => setFormData({ ...formData, commission_amount: e.target.value })}
                className="mt-1"
                placeholder="Dejar vacío para usar la calculada automáticamente"
              />
            </div>
          </div>

          {/* Complementos */}
          {(
            <div className="border-t pt-4">
              <Label className="text-base font-semibold mb-3 block">Complementos</Label>
              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="guia"
                    checked={formData.guia}
                    onChange={(e) => setFormData({...formData, guia: e.target.checked})}
                    className="rounded border-slate-300"
                  />
                  <Label htmlFor="guia" className="cursor-pointer">Guía</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="pantallazo"
                    checked={formData.pantallazo}
                    onChange={(e) => setFormData({...formData, pantallazo: e.target.checked})}
                    className="rounded border-slate-300"
                  />
                  <Label htmlFor="pantallazo" className="cursor-pointer">Pantallazo</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="cfdi"
                    checked={formData.cfdi}
                    onChange={(e) => setFormData({...formData, cfdi: e.target.checked})}
                    className="rounded border-slate-300"
                  />
                  <Label htmlFor="cfdi" className="cursor-pointer">CFDI</Label>
                </div>
              </div>
            </div>
          )}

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