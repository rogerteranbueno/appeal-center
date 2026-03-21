import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, FileSpreadsheet, FileText, File } from 'lucide-react';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { formatDate, formatCurrency } from '@/components/utils/creditUtils';
import { useAuditLog } from '@/components/audit/useAuditLog';

export default function ExportComisionesDialog({ open, onOpenChange, credits = [], clients = [], advisors = [], costPantallazo = 0, costCFDI = 0, costGuia = 0 }) {
  const { logAction } = useAuditLog();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [format, setFormat] = useState('excel');
  const [filterCommissionStatus, setFilterCommissionStatus] = useState('all');
  const [filterAdvisor, setFilterAdvisor] = useState('all');

  const calcDeductions = (credit) =>
    (credit.pantallazo ? costPantallazo : 0) +
    (credit.cfdi ? costCFDI : 0) +
    (credit.guia ? costGuia : 0);

  const calcNet = (credit) => (credit.commission_amount || 0) - calcDeductions(credit);

  const getFiltered = () => {
    return credits.filter(credit => {
      if (filterCommissionStatus !== 'all' && (credit.commission_status || 'Pendiente') !== filterCommissionStatus) return false;
      if (filterAdvisor !== 'all' && credit.advisor_id !== filterAdvisor) return false;
      const dateStr = credit.authorized_date || credit.created_date;
      if (dateFrom || dateTo) {
        if (!dateStr) return false;
        const d = new Date(dateStr);
        if (dateFrom && d < new Date(dateFrom)) return false;
        if (dateTo && d > new Date(dateTo + 'T23:59:59')) return false;
      }
      return true;
    });
  };

  const handleExport = () => {
    const filtered = getFiltered();
    const headers = ['Fecha Autorización', 'Cliente', 'Asesor', 'Financiera', 'Modalidad', 'Plazo', 'Monto', 'CAT', 'Guía', 'Pantallazo', 'CFDI', 'Com. Bruta', 'Deducciones', 'Com. Neta', 'Estado Comisión'];
    const rows = filtered.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      return [
        formatDate(credit.authorized_date || credit.created_date),
        client?.full_name || '',
        advisor?.name || '',
        credit.financiera || '',
        credit.modality || '',
        credit.term_months ? `${credit.term_months}m` : '',
        credit.amount || 0,
        credit.cat ? `${credit.cat}%` : '',
        credit.guia ? 'Sí' : 'No',
        credit.pantallazo ? 'Sí' : 'No',
        credit.cfdi ? 'Sí' : 'No',
        credit.commission_amount || 0,
        calcDeductions(credit),
        calcNet(credit),
        credit.commission_status || 'Pendiente',
      ];
    });

    const parts = ['comisiones'];
    if (filterCommissionStatus !== 'all') parts.push(filterCommissionStatus);
    if (dateFrom) parts.push(dateFrom);
    if (dateTo) parts.push(dateTo);
    const fileName = parts.join('_');

    if (format === 'excel') exportToExcel(rows, headers, fileName);
    else if (format === 'pdf') exportToPDF(rows, headers, fileName, 'Reporte de Comisiones');
    else exportToCSV(rows, headers, fileName);

    logAction('Comision', 'system', 'export',
      `Exportó reporte de comisiones (${filtered.length} registros, formato: ${format})`,
      { registros: filtered.length, formato: format, estado: filterCommissionStatus, asesor: filterAdvisor, desde: dateFrom, hasta: dateTo }
    );
    onOpenChange(false);
  };

  const filteredCount = getFiltered().length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-emerald-600" />
            Exportar Comisiones
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">

          {/* Estado de comisión */}
          <div className="space-y-1">
            <Label className="text-sm font-medium">Estado de comisión</Label>
            <Select value={filterCommissionStatus} onValueChange={setFilterCommissionStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="Pendiente">Pendiente</SelectItem>
                <SelectItem value="Pagada">Pagada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Asesor */}
          <div className="space-y-1">
            <Label className="text-sm font-medium">Asesor</Label>
            <Select value={filterAdvisor} onValueChange={setFilterAdvisor}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los asesores</SelectItem>
                {advisors.map(a => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Rango de fechas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Fecha desde</Label>
              <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium">Fecha hasta</Label>
              <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
          </div>

          {/* Formato */}
          <div className="space-y-1">
            <Label className="text-sm font-medium">Formato</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="excel">
                  <div className="flex items-center gap-2"><FileSpreadsheet className="h-4 w-4 text-green-600" /> Excel (.xlsx)</div>
                </SelectItem>
                <SelectItem value="pdf">
                  <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-red-600" /> PDF</div>
                </SelectItem>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2"><File className="h-4 w-4 text-blue-600" /> CSV</div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Resumen */}
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-3 text-sm text-slate-600 dark:text-slate-300">
            Se exportarán <span className="font-semibold text-emerald-700 dark:text-emerald-400">{filteredCount} registros</span> con los filtros seleccionados
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleExport} disabled={filteredCount === 0} className="bg-emerald-600 hover:bg-emerald-700">
              <Download className="h-4 w-4 mr-2" />
              Descargar ({filteredCount})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}