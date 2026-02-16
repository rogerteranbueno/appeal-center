import React from 'react';
import jsPDF from 'jspdf';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/components/utils/creditUtils';

export default function PDFReport({ credits, clients, advisors, filters }) {
  
  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 20;

    // Header with logo area
    doc.setFillColor(16, 185, 129); // emerald-600
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Portal Makleri', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text('Expertos en financiamiento', pageWidth / 2, 30, { align: 'center' });

    yPos = 55;
    
    // Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Reporte de Ventas', 20, yPos);
    
    yPos += 10;
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(`Generado: ${new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}`, 20, yPos);

    yPos += 15;

    // Metrics Summary
    const totalAmount = credits.reduce((sum, c) => sum + (c.amount || 0), 0);
    const avgAmount = credits.length > 0 ? totalAmount / credits.length : 0;

    doc.setFillColor(241, 245, 249); // slate-100
    doc.rect(15, yPos, pageWidth - 30, 40, 'F');
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0, 0, 0);
    
    // Monto Total
    doc.text('MONTO TOTAL', 20, yPos + 10);
    doc.setFontSize(20);
    doc.setTextColor(16, 185, 129);
    doc.text(formatCurrency(totalAmount), 20, yPos + 25);
    
    // No. Créditos
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('CRÉDITOS', pageWidth / 2, yPos + 10);
    doc.setFontSize(20);
    doc.setTextColor(59, 130, 246);
    doc.text(credits.length.toString(), pageWidth / 2, yPos + 25);
    
    // Ticket Promedio
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('TICKET PROMEDIO', pageWidth - 70, yPos + 10);
    doc.setFontSize(20);
    doc.setTextColor(168, 85, 247);
    doc.text(formatCurrency(avgAmount), pageWidth - 70, yPos + 25);

    yPos += 55;

    // Sales by Channel
    const salesByChannel = {
      'Casa': 0,
      'Asesores': 0,
      'Fuerza de Venta': 0
    };
    
    credits.forEach(c => {
      if (c.sales_channel && salesByChannel[c.sales_channel] !== undefined) {
        salesByChannel[c.sales_channel] += c.amount || 0;
      }
    });

    if (Object.values(salesByChannel).some(v => v > 0)) {
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text('Aportación por Canal de Venta', 20, yPos);
      yPos += 10;

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      Object.entries(salesByChannel).forEach(([channel, amount]) => {
        if (amount > 0) {
          const percentage = ((amount / totalAmount) * 100).toFixed(1);
          doc.setTextColor(0, 0, 0);
          doc.text(`${channel}:`, 25, yPos);
          doc.setTextColor(16, 185, 129);
          doc.text(`${formatCurrency(amount)} (${percentage}%)`, 70, yPos);
          yPos += 7;
        }
      });

      yPos += 10;
    }

    // Top Advisors
    const advisorSales = {};
    credits.forEach(c => {
      if (c.advisor_id) {
        advisorSales[c.advisor_id] = (advisorSales[c.advisor_id] || 0) + (c.amount || 0);
      }
    });

    const topAdvisors = Object.entries(advisorSales)
      .map(([id, sales]) => ({
        advisor: advisors.find(a => a.id === id),
        sales
      }))
      .filter(a => a.advisor)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);

    if (topAdvisors.length > 0) {
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text('Top 5 Asesores', 20, yPos);
      yPos += 10;

      topAdvisors.forEach((item, index) => {
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text(`${index + 1}.`, 25, yPos);
        doc.text(item.advisor.name, 33, yPos);
        doc.setTextColor(16, 185, 129);
        doc.text(formatCurrency(item.sales), pageWidth - 60, yPos);
        yPos += 7;
      });

      yPos += 10;
    }

    // Table Header
    if (yPos > pageHeight - 60) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Detalle de Créditos', 20, yPos);
    yPos += 8;

    // Table headers
    doc.setFillColor(241, 245, 249);
    doc.rect(15, yPos - 5, pageWidth - 30, 8, 'F');
    
    doc.setFontSize(8);
    doc.setFont(undefined, 'bold');
    doc.text('Cliente', 20, yPos);
    doc.text('Monto', pageWidth - 100, yPos);
    doc.text('Producto', pageWidth - 60, yPos);
    
    yPos += 8;

    // Table rows
    doc.setFont(undefined, 'normal');
    credits.slice(0, 20).forEach((credit, index) => {
      if (yPos > pageHeight - 20) {
        doc.addPage();
        yPos = 20;
      }

      const client = clients.find(c => c.id === credit.client_id);
      
      if (index % 2 === 0) {
        doc.setFillColor(249, 250, 251);
        doc.rect(15, yPos - 4, pageWidth - 30, 7, 'F');
      }

      doc.setTextColor(0, 0, 0);
      doc.text(client?.full_name?.substring(0, 30) || 'Cliente', 20, yPos);
      doc.text(formatCurrency(credit.amount), pageWidth - 100, yPos);
      doc.text(credit.product_type?.substring(0, 15) || '-', pageWidth - 60, yPos);
      
      yPos += 7;
    });

    if (credits.length > 20) {
      yPos += 5;
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`Mostrando 20 de ${credits.length} créditos`, 20, yPos);
    }

    // Footer
    const totalPages = doc.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }

    doc.save(`reporte_ventas_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <Button onClick={generatePDF} className="bg-emerald-600 hover:bg-emerald-700">
      <Download className="h-4 w-4 mr-2" />
      Descargar PDF
    </Button>
  );
}