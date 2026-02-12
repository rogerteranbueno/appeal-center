import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Sparkles, Loader2, FileText, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export function AISuggestProduct({ client, onSelect }) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  const getSuggestion = async () => {
    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Eres un asesor de créditos experto. Analiza el perfil del cliente y sugiere el mejor producto y modalidad de crédito.

Cliente:
- Nombre: ${client.full_name}
- Ingreso: $${client.income || 0} ${client.income_frequency || 'mensual'}
- Banco: ${client.bank || 'No especificado'}
- Convenio: ${client.convenio || 'No especificado'}
- Clasificación: ${client.classification || 'Regular'}

Sugiere:
1. Tipo de producto (Nuevo, Compra o Renovación)
2. Modalidad (Nómina o Domiciliado)
3. Monto sugerido basado en sus ingresos (máximo 3 meses de sueldo)
4. Plazo recomendado en meses
5. Razón de tu recomendación

Responde en español de manera clara y concisa.`,
        response_json_schema: {
          type: "object",
          properties: {
            product_type: { type: "string" },
            modality: { type: "string" },
            suggested_amount: { type: "number" },
            suggested_term: { type: "number" },
            reason: { type: "string" }
          }
        }
      });
      setSuggestion(response);
    } catch (error) {
      console.error('Error getting suggestion:', error);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        size="sm"
        onClick={getSuggestion}
        disabled={loading}
        className="w-full border-purple-200 text-purple-700 hover:bg-purple-50"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4 mr-2" />
        )}
        Sugerir producto con IA
      </Button>

      {suggestion && (
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-purple-700 font-medium">
              <CreditCard className="h-4 w-4" />
              Sugerencia IA
            </div>
            <div className="text-sm space-y-1">
              <p><strong>Producto:</strong> {suggestion.product_type}</p>
              <p><strong>Modalidad:</strong> {suggestion.modality}</p>
              <p><strong>Monto:</strong> ${suggestion.suggested_amount?.toLocaleString()}</p>
              <p><strong>Plazo:</strong> {suggestion.suggested_term} meses</p>
              <p className="text-slate-600 mt-2">{suggestion.reason}</p>
            </div>
            <Button
              size="sm"
              onClick={() => onSelect(suggestion)}
              className="w-full mt-2 bg-purple-600 hover:bg-purple-700"
            >
              Aplicar sugerencia
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function AIGenerateContract({ client, credit, open, onOpenChange }) {
  const [loading, setLoading] = useState(false);
  const [contract, setContract] = useState('');

  const generateContract = async () => {
    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Genera un borrador de contrato de crédito personal con la siguiente información:

ACREEDOR: Portal Makleri / Financiera Asociada

DEUDOR:
- Nombre: ${client.full_name}
- RFC: ${client.rfc || 'Por definir'}
- CURP: ${client.curp || 'Por definir'}
- Teléfono: ${client.phone}

CONDICIONES DEL CRÉDITO:
- Monto: $${credit.amount?.toLocaleString() || 0} MXN
- Plazo: ${credit.term_months || 0} meses
- Modalidad: ${credit.modality || 'Por definir'}
- Tasa: ${credit.tasa || 'Por definir'}%
- CAT: ${credit.cat || 'Por definir'}%

Genera un contrato formal en español con cláusulas estándar incluyendo:
1. Datos de las partes
2. Objeto del contrato
3. Monto y condiciones
4. Forma de pago
5. Intereses moratorios
6. Causas de rescisión
7. Jurisdicción

Usa formato legal profesional.`
      });
      setContract(response);
    } catch (error) {
      console.error('Error generating contract:', error);
    }
    setLoading(false);
  };

  React.useEffect(() => {
    if (open && !contract) {
      generateContract();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Borrador de Contrato (IA)
          </DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            <span className="ml-3 text-slate-600">Generando contrato...</span>
          </div>
        ) : (
          <ScrollArea className="h-[60vh]">
            <div className="prose prose-sm max-w-none p-4 whitespace-pre-wrap">
              {contract}
            </div>
          </ScrollArea>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
          <Button
            onClick={() => {
              navigator.clipboard.writeText(contract);
            }}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            Copiar al portapapeles
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}