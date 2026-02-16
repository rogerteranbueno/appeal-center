import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { FileText, Download, Loader2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

export default function CreditContractGenerator({ credit, client, open, onOpenChange }) {
  const [loading, setLoading] = useState(false);
  const [contract, setContract] = useState('');
  const [copied, setCopied] = useState(false);

  const generateContract = async () => {
    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Genera un contrato de crédito personal profesional y completo con la siguiente información:

DATOS DEL ACREEDOR:
- Razón Social: Portal Makleri S.A. de C.V.
- Financiera: ${credit.financiera || 'Financiera Asociada'}

DATOS DEL DEUDOR:
- Nombre Completo: ${client.full_name}
- RFC: ${client.rfc || 'Por completar'}
- CURP: ${client.curp || 'Por completar'}
- Domicilio: Por completar
- Teléfono: ${client.phone}
- Banco: ${client.bank || 'Por especificar'}

CONDICIONES DEL CRÉDITO:
- Monto del crédito: $${credit.amount?.toLocaleString('es-MX')} MXN (${numeroALetras(credit.amount)} PESOS 00/100 M.N.)
- Plazo: ${credit.term_months || 0} meses
- Modalidad de pago: ${credit.modality || 'Por definir'}
- Tipo de producto: ${credit.product_type || 'Crédito personal'}
- Tasa de interés ordinaria anual: ${credit.tasa || 'Por definir'}%
- CAT (Costo Anual Total): ${credit.cat || 'Por definir'}%
- Fecha de inicio: ${credit.start_date ? new Date(credit.start_date).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Por definir'}
- Fecha de vencimiento: ${credit.end_date ? new Date(credit.end_date).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Por definir'}
${credit.discount ? `- Descuento aplicado: ${credit.discount}%` : ''}

INSTRUCCIONES:
Genera un contrato de crédito formal en español mexicano que incluya las siguientes secciones:

1. DECLARACIONES DE LAS PARTES
2. OBJETO DEL CONTRATO
3. MONTO Y CONDICIONES DEL CRÉDITO
4. PLAZO Y FORMA DE PAGO
5. INTERESES ORDINARIOS Y MORATORIOS
6. AMORTIZACIÓN
7. OBLIGACIONES DEL DEUDOR
8. CAUSAS DE VENCIMIENTO ANTICIPADO
9. GARANTÍAS
10. JURISDICCIÓN Y COMPETENCIA
11. FIRMAS

El contrato debe:
- Estar en formato legal profesional mexicano
- Incluir cláusulas estándar de protección para ambas partes
- Ser claro y específico en términos financieros
- Cumplir con regulaciones mexicanas de crédito
- Incluir espacios para firmas y testigos
- Tener fecha de elaboración: ${new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}

Usa lenguaje formal y legal apropiado.`,
      });
      setContract(response);
      toast.success('Contrato generado exitosamente');
    } catch (error) {
      console.error('Error generating contract:', error);
      toast.error('Error al generar el contrato');
    }
    setLoading(false);
  };

  const numeroALetras = (num) => {
    if (!num || num === 0) return 'CERO';
    const unidades = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
    const decenas = ['', 'DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    const especiales = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
    
    if (num < 10) return unidades[num];
    if (num >= 10 && num < 20) return especiales[num - 10];
    if (num >= 20 && num < 100) {
      const dec = Math.floor(num / 10);
      const uni = num % 10;
      return decenas[dec] + (uni ? ' Y ' + unidades[uni] : '');
    }
    if (num >= 100 && num < 1000) {
      const cen = Math.floor(num / 100);
      const resto = num % 100;
      const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
      if (num === 100) return 'CIEN';
      return centenas[cen] + (resto ? ' ' + numeroALetras(resto) : '');
    }
    if (num >= 1000) {
      const miles = Math.floor(num / 1000);
      const resto = num % 1000;
      return (miles === 1 ? 'MIL' : numeroALetras(miles) + ' MIL') + (resto ? ' ' + numeroALetras(resto) : '');
    }
    return '';
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(contract);
    setCopied(true);
    toast.success('Contrato copiado al portapapeles');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([contract], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Contrato_${client.full_name.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Contrato descargado');
  };

  React.useEffect(() => {
    if (open && !contract) {
      generateContract();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileText className="h-6 w-6 text-emerald-600" />
            Contrato de Crédito (Generado por IA)
          </DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-emerald-600" />
            <p className="text-slate-600 dark:text-slate-400">Generando contrato profesional...</p>
            <p className="text-sm text-slate-500">Esto puede tomar unos segundos</p>
          </div>
        ) : (
          <>
            <ScrollArea className="h-[55vh] border rounded-lg p-6 bg-slate-50 dark:bg-slate-900">
              <div className="prose prose-sm max-w-none whitespace-pre-wrap font-mono text-sm">
                {contract}
              </div>
            </ScrollArea>
            
            <div className="flex items-center justify-between pt-4 border-t">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ⚠️ Revisar y ajustar según necesidades legales específicas
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cerrar
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDownload}
                  className="border-blue-200 text-blue-700 hover:bg-blue-50"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Descargar
                </Button>
                <Button
                  onClick={handleCopy}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar
                    </>
                  )}
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}