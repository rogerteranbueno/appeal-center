import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Target, Loader2, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

export default function OpportunityPredictor({ opportunity, client, allOpportunities = [] }) {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const predictSuccess = async () => {
    setLoading(true);
    try {
      // Get historical data
      const wonOpps = allOpportunities.filter(o => o.stage === 'Ganado');
      const lostOpps = allOpportunities.filter(o => o.stage === 'Perdido');

      const prompt = `Analiza la siguiente oportunidad de venta y predice su probabilidad de éxito basándote en datos históricos:

OPORTUNIDAD ACTUAL:
- Nombre: ${opportunity.name}
- Valor: $${opportunity.value}
- Etapa actual: ${opportunity.stage}
- Probabilidad estimada: ${opportunity.probability || 50}%
- Tipo de producto: ${opportunity.product_type || 'N/A'}
- Fuente: ${opportunity.source || 'N/A'}
- Fecha esperada de cierre: ${opportunity.expected_close_date || 'N/A'}
- Días desde creación: ${Math.floor((new Date() - new Date(opportunity.created_date)) / (1000 * 60 * 60 * 24))}

PERFIL DEL CLIENTE:
- Clasificación: ${client.classification || 'Regular'}
- Lead Score: ${client.lead_score || 0}/100
- Temperatura: ${client.lead_temperature || 'N/A'}
- Pipeline Stage: ${client.pipeline_stage || 'Prospecto'}
- Total de interacciones: ${client.interaction_count || 0}
- Última interacción: ${client.last_interaction_date || 'N/A'}

DATOS HISTÓRICOS:
- Total oportunidades ganadas: ${wonOpps.length}
- Total oportunidades perdidas: ${lostOpps.length}
- Tasa de conversión global: ${wonOpps.length > 0 ? ((wonOpps.length / (wonOpps.length + lostOpps.length)) * 100).toFixed(1) : 0}%
- Valor promedio ganado: $${wonOpps.length > 0 ? (wonOpps.reduce((sum, o) => sum + o.value, 0) / wonOpps.length).toFixed(0) : 0}

Proporciona un análisis predictivo detallado.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            predicted_probability: { type: 'number' },
            confidence_level: { type: 'string' },
            key_factors: {
              type: 'object',
              properties: {
                positive: { type: 'array', items: { type: 'string' } },
                negative: { type: 'array', items: { type: 'string' } }
              }
            },
            recommended_actions: { type: 'array', items: { type: 'string' } },
            estimated_close_date: { type: 'string' },
            risk_assessment: { type: 'string' }
          }
        }
      });

      setPrediction(response);
    } catch (error) {
      toast.error('Error al predecir probabilidad');
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold flex items-center gap-2 dark:text-white">
            <Target className="h-4 w-4 text-blue-600" />
            Predicción de Éxito con IA
          </h4>
          <Button
            size="sm"
            variant="outline"
            onClick={predictSuccess}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Analizando...
              </>
            ) : (
              'Predecir'
            )}
          </Button>
        </div>

        {prediction && (
          <div className="space-y-4">
            <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium dark:text-white">Probabilidad Predicha</span>
                <div className="flex items-center gap-2">
                  {prediction.predicted_probability >= opportunity.probability ? (
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className="text-2xl font-bold text-blue-600">
                    {prediction.predicted_probability}%
                  </span>
                </div>
              </div>
              <Progress value={prediction.predicted_probability} className="h-2 mb-2" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Original: {opportunity.probability || 50}%
                </span>
                <Badge variant="outline">{prediction.confidence_level}</Badge>
              </div>
            </div>

            {prediction.key_factors && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-300 mb-2">
                    Factores Positivos
                  </p>
                  <ul className="text-xs text-emerald-700 dark:text-emerald-400 space-y-1">
                    {prediction.key_factors.positive?.map((factor, idx) => (
                      <li key={idx}>• {factor}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <p className="text-xs font-semibold text-red-900 dark:text-red-300 mb-2">
                    Factores Negativos
                  </p>
                  <ul className="text-xs text-red-700 dark:text-red-400 space-y-1">
                    {prediction.key_factors.negative?.map((factor, idx) => (
                      <li key={idx}>• {factor}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {prediction.risk_assessment && (
              <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                <p className="text-xs font-semibold text-amber-900 dark:text-amber-300 mb-1 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Evaluación de Riesgo
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  {prediction.risk_assessment}
                </p>
              </div>
            )}

            {prediction.recommended_actions && prediction.recommended_actions.length > 0 && (
              <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <p className="text-xs font-semibold dark:text-white mb-2">Acciones Recomendadas</p>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  {prediction.recommended_actions.map((action, idx) => (
                    <li key={idx}>• {action}</li>
                  ))}
                </ul>
              </div>
            )}

            {prediction.estimated_close_date && (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Fecha estimada de cierre: {prediction.estimated_close_date}
              </p>
            )}
          </div>
        )}

        {!prediction && !loading && (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
            Usa IA para predecir la probabilidad de éxito basada en datos históricos
          </p>
        )}
      </CardContent>
    </Card>
  );
}