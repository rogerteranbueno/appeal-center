import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Sparkles, Loader2, ChevronRight, Phone, Mail, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function AIActionSuggestions({ client, communications = [], opportunities = [] }) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);

  const analyzeCommunications = async () => {
    setLoading(true);
    try {
      const prompt = `Analiza el siguiente perfil de cliente y su historial de comunicaciones para sugerir las próximas mejores acciones:

PERFIL DEL CLIENTE:
- Nombre: ${client.full_name}
- Clasificación: ${client.classification || 'Regular'}
- Etapa en pipeline: ${client.pipeline_stage || 'Prospecto'}
- Lead Score: ${client.lead_score || 0}/100
- Temperatura: ${client.lead_temperature || 'N/A'}
- Última interacción: ${client.last_interaction_date || 'Sin interacciones'}
- Total de interacciones: ${client.interaction_count || 0}

HISTORIAL DE COMUNICACIONES (últimas 5):
${communications.slice(0, 5).map(c => `
- ${c.type} (${c.direction}): ${c.subject}
  Resultado: ${c.outcome || 'N/A'}
  Fecha: ${c.created_date}
  ${c.next_action ? `Próxima acción planeada: ${c.next_action}` : ''}
`).join('\n')}

OPORTUNIDADES ACTIVAS:
${opportunities.filter(o => o.stage !== 'Ganado' && o.stage !== 'Perdido').map(o => `
- ${o.name} (${o.stage})
  Valor: $${o.value}
  Probabilidad: ${o.probability}%
`).join('\n') || 'Sin oportunidades activas'}

Proporciona 3 sugerencias concretas y accionables de próximos pasos para este cliente, considerando:
1. El momento óptimo para contactar
2. El canal de comunicación más apropiado
3. El tipo de oferta o mensaje que podría resonar mejor
4. La urgencia de cada acción`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            next_actions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  action: { type: 'string' },
                  channel: { type: 'string' },
                  priority: { type: 'string' },
                  timing: { type: 'string' },
                  rationale: { type: 'string' }
                }
              }
            },
            overall_strategy: { type: 'string' },
            risk_factors: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      setSuggestions(response);
    } catch (error) {
      toast.error('Error al generar sugerencias');
      console.error(error);
    }
    setLoading(false);
  };

  const actionIcons = {
    'Llamada': Phone,
    'Email': Mail,
    'Reunión': Calendar,
    'WhatsApp': Phone
  };

  const priorityColors = {
    'Alta': 'bg-red-100 text-red-700',
    'Media': 'bg-amber-100 text-amber-700',
    'Baja': 'bg-blue-100 text-blue-700',
    'Urgente': 'bg-red-100 text-red-700'
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2 dark:text-white">
            <Sparkles className="h-5 w-5 text-purple-600" />
            Sugerencias de IA
          </CardTitle>
          <Button
            size="sm"
            onClick={analyzeCommunications}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analizando...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Analizar
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!suggestions && !loading && (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
            Analiza el historial de comunicaciones para obtener sugerencias personalizadas de próximos pasos
          </p>
        )}

        {suggestions && (
          <div className="space-y-4">
            {suggestions.overall_strategy && (
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="text-sm font-medium text-purple-900 dark:text-purple-300 mb-1">
                  Estrategia General
                </p>
                <p className="text-sm text-purple-700 dark:text-purple-400">
                  {suggestions.overall_strategy}
                </p>
              </div>
            )}

            <div className="space-y-3">
              <h4 className="text-sm font-semibold dark:text-white">Próximas Acciones Recomendadas:</h4>
              {suggestions.next_actions?.map((action, idx) => {
                const Icon = actionIcons[action.channel] || ChevronRight;
                return (
                  <div key={idx} className="p-3 border rounded-lg dark:border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                        <Icon className="h-4 w-4 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-medium text-sm dark:text-white">{action.action}</h5>
                          <Badge className={priorityColors[action.priority] || 'bg-slate-100 text-slate-700'}>
                            {action.priority}
                          </Badge>
                        </div>
                        <div className="flex gap-2 mb-2 text-xs">
                          <Badge variant="outline">{action.channel}</Badge>
                          <Badge variant="outline">{action.timing}</Badge>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {action.rationale}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {suggestions.risk_factors && suggestions.risk_factors.length > 0 && (
              <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                <p className="text-sm font-medium text-amber-900 dark:text-amber-300 mb-2">
                  Factores de Riesgo
                </p>
                <ul className="text-sm text-amber-700 dark:text-amber-400 space-y-1">
                  {suggestions.risk_factors.map((risk, idx) => (
                    <li key={idx}>• {risk}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}