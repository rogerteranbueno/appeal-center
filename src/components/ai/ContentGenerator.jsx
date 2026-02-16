import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Wand2, Loader2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function ContentGenerator({ client, credit, type = 'email' }) {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const [copied, setCopied] = useState(false);

  const generateContent = async (contentType) => {
    setLoading(true);
    setContent('');
    
    try {
      let prompt = '';
      
      if (contentType === 'email_followup') {
        prompt = `Genera un email profesional de seguimiento para un cliente de servicios financieros:

INFORMACIÓN DEL CLIENTE:
- Nombre: ${client.full_name}
- Clasificación: ${client.classification || 'Regular'}
- Etapa: ${client.pipeline_stage || 'Prospecto'}
${credit ? `
INFORMACIÓN DEL CRÉDITO:
- Tipo: ${credit.product_type}
- Monto: $${credit.amount}
- Plazo: ${credit.term_months} meses
- Estado: ${credit.status}
- Financiera: ${credit.financiera || 'N/A'}
` : ''}

Genera un email cálido, profesional y personalizado que:
1. Haga referencia al contexto del cliente
2. Ofrezca valor (información útil o actualización)
3. Incluya un call-to-action claro
4. Mantenga un tono amigable pero profesional

Incluye asunto y cuerpo del mensaje.`;
      } else if (contentType === 'credit_description') {
        prompt = `Genera una descripción profesional y atractiva para el siguiente crédito:

DETALLES DEL CRÉDITO:
- Tipo de producto: ${credit.product_type}
- Monto: $${credit.amount}
- Plazo: ${credit.term_months} meses
- Tasa: ${credit.tasa || 'N/A'}%
- CAT: ${credit.cat || 'N/A'}%
- Modalidad: ${credit.modality}
- Financiera: ${credit.financiera || 'N/A'}
- Canal de venta: ${credit.sales_channel}

CLIENTE:
- Nombre: ${client.full_name}
- Perfil: ${client.classification || 'Regular'}

Genera una descripción que:
1. Destaque los beneficios clave del crédito
2. Sea clara y fácil de entender
3. Mencione términos importantes
4. Sea persuasiva pero honesta`;
      } else if (contentType === 'whatsapp_message') {
        prompt = `Genera un mensaje de WhatsApp breve y efectivo para el cliente:

CLIENTE: ${client.full_name}
CONTEXTO: ${client.pipeline_stage || 'Prospecto'}
${credit ? `CRÉDITO: ${credit.product_type} - $${credit.amount}` : ''}

El mensaje debe ser:
1. Corto (máximo 3 líneas)
2. Amigable y cercano
3. Con un call-to-action claro
4. Apropiado para WhatsApp`;
      }

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            subject: { type: 'string' },
            body: { type: 'string' }
          }
        }
      });

      setContent(response.subject ? `${response.subject}\n\n${response.body}` : response.body);
    } catch (error) {
      toast.error('Error al generar contenido');
      console.error(error);
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    toast.success('Copiado al portapapeles');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2 dark:text-white">
          <Wand2 className="h-5 w-5 text-blue-600" />
          Generador de Contenido con IA
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="email">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="description">Descripción</TabsTrigger>
            <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="space-y-3">
            <Button
              onClick={() => generateContent('email_followup')}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generar Email de Seguimiento
                </>
              )}
            </Button>
          </TabsContent>

          <TabsContent value="description" className="space-y-3">
            {credit ? (
              <Button
                onClick={() => generateContent('credit_description')}
                disabled={loading}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4 mr-2" />
                    Generar Descripción de Crédito
                  </>
                )}
              </Button>
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">
                Selecciona un crédito para generar descripción
              </p>
            )}
          </TabsContent>

          <TabsContent value="whatsapp" className="space-y-3">
            <Button
              onClick={() => generateContent('whatsapp_message')}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generar Mensaje de WhatsApp
                </>
              )}
            </Button>
          </TabsContent>
        </Tabs>

        {content && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium dark:text-white">Contenido Generado:</span>
              <Button
                size="sm"
                variant="outline"
                onClick={copyToClipboard}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    Copiar
                  </>
                )}
              </Button>
            </div>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="font-mono text-sm"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Puedes editar el contenido generado antes de usarlo
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}