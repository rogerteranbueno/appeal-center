import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, FileSpreadsheet, FileText, File } from 'lucide-react';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { formatDate, formatCurrency } from '@/components/utils/creditUtils';

export default function ExportDateDialog({ open, onOpenChange, credits, clients, advisors, title = 'Exportar Reporte' }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [format, setFormat] = useState('excel');

  const getFilteredData = () => {
    return credits.filter(credit => {
      const dateStr = credit.authorized_date || credit.created_date;
      if (!dateStr) return !dateFrom && !dateTo;
      const d = new Date(dateStr);
      if (dateFrom && d < new Date(dateFrom)) return false;
      if (dateTo && d > new Date(dateTo + 'T23:59:59')) return false;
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
    const fileName = `reporte_${dateFrom || 'inicio'}_${dateTo || 'fin'}`;
    if (format === 'excel') exportToExcel(rows, headers, fileName);
    else if (format === 'pdf') exportToPDF(rows, headers, fileName, title);
    else exportToCSV(rows, headers, fileName);
    onOpenChange(false);
  };

  const filteredCount = getFilteredData().length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-emerald-600" />
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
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

          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-3 text-sm text-slate-600 dark:text-slate-300">
            {!dateFrom && !dateTo
              ? `Se exportarán todos los registros (${filteredCount})`
              : `Se exportarán ${filteredCount} registros en el rango seleccionado`}
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleExport} className="bg-emerald-600 hover:bg-emerald-700">
              <Download className="h-4 w-4 mr-2" />
              Descargar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}