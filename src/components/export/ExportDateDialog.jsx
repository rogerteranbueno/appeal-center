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

const CREDIT_STATUSES = ['Iniciado', 'En espera de saldos', 'En Proceso', 'Enviado', 'Autorizado', 'Cancelado'];

export default function ExportDateDialog({ open, onOpenChange, credits = [], clients = [], advisors = [], title = 'Exportar Reporte' }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [format, setFormat] = useState('excel');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAdvisor, setFilterAdvisor] = useState('all');
  const { logAction } = useAuditLog();

  const getFilteredData = () => {
    return credits.filter(credit => {
      if (filterStatus !== 'all' && credit.status !== filterStatus) return false;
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

  const buildExportData = (filtered) => {
    const headers = ['Fecha', 'Cliente', 'Teléfono', 'Convenio', 'Producto', 'Modalidad', 'Canal', 'Monto', 'Plazo', 'CAT', 'Tasa', 'Asesor', 'Financiera', 'Estado'];
    const rows = filtered.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      return [
        formatDate(credit.authorized_date || credit.created_date),
        client?.full_name || '',
        client?.phone || '',
        client?.convenio || '',
        credit.product_type || '',
        credit.modality || '',
        credit.sales_channel || '',
        credit.amount || 0,
        credit.term_months ? `${credit.term_months}m` : '',
        credit.cat ? `${credit.cat}%` : '',
        credit.tasa ? `${credit.tasa}%` : '',
        advisor?.name || '',
        credit.financiera || '',
        credit.status || '',
      ];
    });
    return { headers, rows };
  };

  const handleExport = () => {
    const filtered = getFilteredData();
    const { headers, rows } = buildExportData(filtered);
    const parts = ['reporte'];
    if (filterStatus !== 'all') parts.push(filterStatus.replace(/\s+/g, '_'));
    if (dateFrom) parts.push(dateFrom);
    if (dateTo) parts.push(dateTo);
    const fileName = parts.join('_');
    if (format === 'excel') exportToExcel(rows, headers, fileName);
    else if (format === 'pdf') exportToPDF(rows, headers, fileName, title);
    else exportToCSV(rows, headers, fileName);

    logAction('Reporte', 'system', 'export',
      `Exportó reporte "${title}" (${filtered.length} registros, formato: ${format})`,
      { registros: filtered.length, formato: format, estatus: filterStatus, desde: dateFrom, hasta: dateTo }
    );
    onOpenChange(false);
  };

  const filteredCount = getFilteredData().length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-emerald-600" />
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">

          {/* Estatus */}
          <div className="space-y-1">
            <Label className="text-sm font-medium">Estatus</Label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estatus</SelectItem>
                {CREDIT_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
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