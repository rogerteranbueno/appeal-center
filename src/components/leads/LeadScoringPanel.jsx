import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Flame, TrendingUp, RefreshCw, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { calculateLeadScore, getLeadTemperature, updateClientScore, LeadScoreDisplay } from './LeadScoreCalculator';
import { formatCurrency } from '@/components/utils/creditUtils';

export default function LeadScoringPanel({ client }) {
  const [isCalculating, setIsCalculating] = useState(false);
  const queryClient = useQueryClient();

  const { data: credits = [] } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  const { data: interactions = [] } = useQuery({
    queryKey: ['interactions', client.id],
    queryFn: () => base44.entities.ClientInteraction.filter({ client_id: client.id }),
    enabled: !!client.id
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const handleRecalculate = async () => {
    setIsCalculating(true);
    try {
      const { score, temperature } = await updateClientScore(client, credits, interactions);
      
      // Check if lead became hot and notify
      if (temperature === 'Caliente' && client.lead_temperature !== 'Caliente') {
        await base44.entities.Notification.create({
          user_email: client.created_by || 'admin@makleri.com',
          type: 'lead_hot',
          title: 'Lead Caliente Detectado',
          message: `${client.full_name} ha sido calificado como lead caliente (Score: ${score})`,
          link_url: `/ClientDetail?id=${client.id}`
        });
      }
      
      toast.success(`Score actualizado: ${score} - ${temperature}`);
    } catch (error) {
      toast.error('Error al calcular score');
    } finally {
      setIsCalculating(false);
    }
  };

  const currentScore = client.lead_score || 0;
  const currentTemperature = client.lead_temperature || getLeadTemperature(currentScore);

  const temperatureColors = {
    'Caliente': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    'Tibio': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    'Frío': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-base flex items-center justify-between dark:text-white">
          <span className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            Scoring de Lead
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={handleRecalculate}
            disabled={isCalculating}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isCalculating ? 'animate-spin' : ''}`} />
            Recalcular
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-3">
              <LeadScoreDisplay score={currentScore} temperature={currentTemperature} size="lg" />
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Temperatura</p>
                <Badge className={`${temperatureColors[currentTemperature]} flex items-center gap-1 w-fit`}>
                  {currentTemperature === 'Caliente' && <Flame className="h-3 w-3" />}
                  {currentTemperature}
                </Badge>
              </div>
            </div>

            <div className="space-y-3 mt-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Información completa</span>
                  <span className="text-xs font-medium">
                    {[client.phone, client.birth_date, client.bank, client.rfc, client.convenio].filter(Boolean).length * 3}/15
                  </span>
                </div>
                <Progress 
                  value={([client.phone, client.birth_date, client.bank, client.rfc, client.convenio].filter(Boolean).length / 5) * 100} 
                  className="h-2" 
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Capacidad de ingreso</span>
                  <span className="text-xs font-medium">
                    {Math.min(20, Math.floor((client.income || 0) / 2500))}/20
                  </span>
                </div>
                <Progress 
                  value={Math.min(100, ((client.income || 0) / 50000) * 100)} 
                  className="h-2" 
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Actividad digital</span>
                  <span className="text-xs font-medium">
                    {Math.min(15, interactions.length)}/15
                  </span>
                </div>
                <Progress 
                  value={Math.min(100, (interactions.length / 15) * 100)} 
                  className="h-2" 
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Engagement</span>
                  <span className="text-xs font-medium">
                    {Math.min(15, (client.interaction_count || 0) * 3)}/15
                  </span>
                </div>
                <Progress 
                  value={Math.min(100, ((client.interaction_count || 0) / 5) * 100)} 
                  className="h-2" 
                />
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <strong>Recomendación:</strong> {
                  currentScore >= 70 
                    ? '¡Prioridad alta! Contactar inmediatamente.' 
                    : currentScore >= 40 
                      ? 'Dar seguimiento cercano y nutrir el lead.' 
                      : 'Requiere más información y seguimiento.'
                }
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}