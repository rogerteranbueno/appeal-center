
export function exportToExcel(data, headers, filename) {
  // Export as CSV with .xls extension for Excel compatibility using tab delimiter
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
  const date = new Date().toLocaleDateString('es-MX');
  const rows = data.map(row =>
    `<tr>${row.map(cell => `<td style="border:1px solid #ccc;padding:4px 8px;font-size:11px;">${cell ?? ''}</td>`).join('')}</tr>`
  ).join('');
  const head = headers.map(h =>
    `<th style="background:#16a34a;color:#fff;border:1px solid #15803d;padding:5px 8px;font-size:11px;text-align:left;">${h}</th>`
  ).join('');

  const html = `<html><head><title>${title}</title>
    <style>body{font-family:Arial,sans-serif;margin:20px;}h2{color:#15803d;}p{color:#666;font-size:12px;}table{border-collapse:collapse;width:100%;}@media print{button{display:none}}</style>
    </head><body>
    <h2>${title}</h2><p>Generado: ${date}</p>
    <table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>
    <br/><button onclick="window.print()">Imprimir / Guardar PDF</button>
    </body></html>`;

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
