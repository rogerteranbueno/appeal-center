
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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
  const doc = new jsPDF('l', 'mm', 'a4');
  
  // Title
  doc.setFontSize(16);
  doc.text(title, 14, 15);
  
  // Date
  doc.setFontSize(10);
  doc.text(`Generado: ${new Date().toLocaleDateString('es-MX')}`, 14, 22);
  
  // Table
  autoTable(doc, {
    head: [headers],
    body: data,
    startY: 28,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [22, 163, 74] }
  });
  
  doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportToCSV(data, headers, filename) {
  const csvContent = [
    headers.join(','),
    ...data.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
}
