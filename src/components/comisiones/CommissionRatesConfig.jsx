import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Plus, Pencil, Check, X } from 'lucide-react';

const EMPTY = { financiera: '', plazo_meses: '', cat_min: '', cat_max: '', commission_pct: '', notes: '' };

export default function CommissionRatesConfig() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(EMPTY);
  const [newRow, setNewRow] = useState(false);
  const [newData, setNewData] = useState(EMPTY);

  const { data: rates = [], isLoading } = useQuery({
    queryKey: ['commission_rates'],
    queryFn: () => base44.entities.CommissionRate.list('financiera')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CommissionRate.create(data),
    onSuccess: () => { queryClient.invalidateQueries(['commission_rates']); setNewRow(false); setNewData(EMPTY); }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CommissionRate.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['commission_rates']); setEditingId(null); }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CommissionRate.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['commission_rates'])
  });

  const parseRow = (d) => ({
    financiera: d.financiera,
    plazo_meses: d.plazo_meses !== '' ? Number(d.plazo_meses) : null,
    cat_min: d.cat_min !== '' ? Number(d.cat_min) : null,
    cat_max: d.cat_max !== '' ? Number(d.cat_max) : null,
    commission_pct: Number(d.commission_pct),
    notes: d.notes || ''
  });

  const RowInput = ({ value, onChange, placeholder, type = 'text', className = 'w-24' }) => (
    <Input
      type={type}
      className={`h-7 text-xs px-2 ${className}`}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Define el % de comisión por financiera, plazo y rango de CAT. El sistema calculará automáticamente la comisión al registrar un crédito.
        </p>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={() => { setNewRow(true); setNewData(EMPTY); }}>
          <Plus className="h-4 w-4 mr-1" /> Agregar
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-700">
              <TableHead className="text-xs">Financiera</TableHead>
              <TableHead className="text-xs">Plazo (meses)</TableHead>
              <TableHead className="text-xs">CAT mín %</TableHead>
              <TableHead className="text-xs">CAT máx %</TableHead>
              <TableHead className="text-xs font-bold text-emerald-700">Comisión %</TableHead>
              <TableHead className="text-xs">Notas</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={7} className="text-center text-slate-400 py-4">Cargando...</TableCell></TableRow>
            )}
            {rates.map(rate => (
              <TableRow key={rate.id}>
                {editingId === rate.id ? (
                  <>
                    <TableCell><RowInput value={editData.financiera} onChange={v => setEditData(p => ({ ...p, financiera: v }))} placeholder="Financiera" className="w-32" /></TableCell>
                    <TableCell><RowInput type="number" value={editData.plazo_meses} onChange={v => setEditData(p => ({ ...p, plazo_meses: v }))} placeholder="60" /></TableCell>
                    <TableCell><RowInput type="number" value={editData.cat_min} onChange={v => setEditData(p => ({ ...p, cat_min: v }))} placeholder="34" /></TableCell>
                    <TableCell><RowInput type="number" value={editData.cat_max} onChange={v => setEditData(p => ({ ...p, cat_max: v }))} placeholder="40" /></TableCell>
                    <TableCell><RowInput type="number" value={editData.commission_pct} onChange={v => setEditData(p => ({ ...p, commission_pct: v }))} placeholder="4.5" /></TableCell>
                    <TableCell><RowInput value={editData.notes} onChange={v => setEditData(p => ({ ...p, notes: v }))} placeholder="Notas" className="w-28" /></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateMutation.mutate({ id: rate.id, data: parseRow(editData) })}><Check className="h-3 w-3 text-emerald-600" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingId(null)}><X className="h-3 w-3 text-red-500" /></Button>
                      </div>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell className="font-medium text-sm">{rate.financiera}</TableCell>
                    <TableCell className="text-sm">{rate.plazo_meses ? `${rate.plazo_meses}m` : '-'}</TableCell>
                    <TableCell className="text-sm">{rate.cat_min != null ? `${rate.cat_min}%` : '-'}</TableCell>
                    <TableCell className="text-sm">{rate.cat_max != null ? `${rate.cat_max}%` : '-'}</TableCell>
                    <TableCell className="font-bold text-emerald-700">{rate.commission_pct}%</TableCell>
                    <TableCell className="text-xs text-slate-500">{rate.notes || '-'}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setEditingId(rate.id); setEditData({ financiera: rate.financiera || '', plazo_meses: rate.plazo_meses ?? '', cat_min: rate.cat_min ?? '', cat_max: rate.cat_max ?? '', commission_pct: rate.commission_pct ?? '', notes: rate.notes || '' }); }}><Pencil className="h-3 w-3" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => deleteMutation.mutate(rate.id)}><Trash2 className="h-3 w-3 text-red-500" /></Button>
                      </div>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
            {newRow && (
              <TableRow className="bg-emerald-50 dark:bg-emerald-900/20">
                <TableCell><RowInput value={newData.financiera} onChange={v => setNewData(p => ({ ...p, financiera: v }))} placeholder="Financiera" className="w-32" /></TableCell>
                <TableCell><RowInput type="number" value={newData.plazo_meses} onChange={v => setNewData(p => ({ ...p, plazo_meses: v }))} placeholder="60" /></TableCell>
                <TableCell><RowInput type="number" value={newData.cat_min} onChange={v => setNewData(p => ({ ...p, cat_min: v }))} placeholder="34" /></TableCell>
                <TableCell><RowInput type="number" value={newData.cat_max} onChange={v => setNewData(p => ({ ...p, cat_max: v }))} placeholder="40.95" /></TableCell>
                <TableCell><RowInput type="number" value={newData.commission_pct} onChange={v => setNewData(p => ({ ...p, commission_pct: v }))} placeholder="4.5" /></TableCell>
                <TableCell><RowInput value={newData.notes} onChange={v => setNewData(p => ({ ...p, notes: v }))} placeholder="Notas" className="w-28" /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => createMutation.mutate(parseRow(newData))} disabled={!newData.financiera || !newData.commission_pct}><Check className="h-3 w-3 text-emerald-600" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setNewRow(false)}><X className="h-3 w-3 text-red-500" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {!isLoading && rates.length === 0 && !newRow && (
              <TableRow><TableCell colSpan={7} className="text-center text-slate-400 py-6">No hay tarifas configuradas. Haz clic en "Agregar" para empezar.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}