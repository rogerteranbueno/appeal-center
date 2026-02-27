
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToExcel(data, headers, filename) {
  const csvContent = [
    headers.join('\t'),
    ...data.map(row => row.map(cell => `${cell ?? ''}`).join('\t'))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.xls`;
  link.click();
}

export function exportToPDF(data, headers, filename, title) {
  const dateStr = new Date().toLocaleDateString('es-MX');
  const rows = data.map(row =>
    `<tr>${row.map(cell => `<td style="border:1px solid #ccc;padding:4px;font-size:11px;">${cell ?? ''}</td>`).join('')}</tr>`
  ).join('');

  const html = `
    <html><head><style>
      body { font-family: Arial, sans-serif; }
      table { border-collapse: collapse; width: 100%; }
      th { background: #16a34a; color: white; padding: 6px; font-size: 11px; text-align: left; border: 1px solid #ccc; }
    </style></head>
    <body>
      <h2 style="margin-bottom:4px;">${title}</h2>
      <p style="color:#666;font-size:12px;">Generado: ${dateStr}</p>
      <table>
        <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <script>window.onload = () => { window.print(); }<\/script>
    </body></html>
  `;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
}

export function exportToCSV(data, headers, filename) {
  const csvContent = [
    headers.join(','),
    ...data.map(row => row.map(cell => `"${cell ?? ''}"`).join(','))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
}
