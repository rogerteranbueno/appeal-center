import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Flame, TrendingUp, RefreshCw, Eye, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { calculateLeadScore, getLeadTemperature, LeadScoreDisplay } from '@/components/leads/LeadScoreCalculator';
import { formatCurrency } from '@/components/utils/creditUtils';

export default function LeadScoring() {
  const [isRecalculating, setIsRecalculating] = useState(false);
  const queryClient = useQueryClient();

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('-lead_score')
  });

  const { data: credits = [] } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  const { data: allInteractions = [] } = useQuery({
    queryKey: ['allInteractions'],
    queryFn: () => base44.entities.ClientInteraction.list()
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const recalculateAll = async () => {
    setIsRecalculating(true);
    try {
      let hotLeadsFound = 0;
      
      for (const client of clients) {
        const clientInteractions = allInteractions.filter(i => i.client_id === client.id);
        const score = calculateLeadScore(client, credits, clientInteractions);
        const temperature = getLeadTemperature(score);
        
        await updateMutation.mutateAsync({
          id: client.id,
          data: { lead_score: score, lead_temperature: temperature }
        });

        if (temperature === 'Caliente' && client.lead_temperature !== 'Caliente') {
          hotLeadsFound++;
        }
      }
      
      toast.success(`Scores actualizados. ${hotLeadsFound} leads calientes detectados.`);
    } catch (error) {
      toast.error('Error al recalcular scores');
    } finally {
      setIsRecalculating(false);
    }
  };

  const hotLeads = clients.filter(c => c.lead_temperature === 'Caliente');
  const warmLeads = clients.filter(c => c.lead_temperature === 'Tibio');
  const coldLeads = clients.filter(c => c.lead_temperature === 'Frío' || !c.lead_temperature);

  const temperatureColors = {
    'Caliente': 'bg-red-100 text-red-800',
    'Tibio': 'bg-amber-100 text-amber-800',
    'Frío': 'bg-blue-100 text-blue-800'
  };

  const renderLeadsList = (leadsList) => (
    <div className="space-y-3">
      {leadsList.map((client) => (
        <div key={client.id} className="p-4 border dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <LeadScoreDisplay 
                  score={client.lead_score || 0} 
                  temperature={client.lead_temperature || 'Frío'} 
                  size="md" 
                />
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white">{client.full_name}</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{client.phone}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge className={temperatureColors[client.lead_temperature]}>
                  {client.lead_temperature || 'Sin evaluar'}
                </Badge>
                <Badge variant="outline">{client.pipeline_stage || 'Prospecto'}</Badge>
                {client.income && (
                  <Badge variant="outline">{formatCurrency(client.income)}/mes</Badge>
                )}
                {client.interaction_count > 0 && (
                  <Badge variant="outline">{client.interaction_count} interacciones</Badge>
                )}
              </div>
            </div>
            
            <Link to={createPageUrl(`ClientDetail?id=${client.id}`)}>
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                Ver
              </Button>
            </Link>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Scoring de Leads</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Prioriza prospectos con mayor potencial</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Button 
            onClick={recalculateAll}
            disabled={isRecalculating}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRecalculating ? 'animate-spin' : ''}`} />
            {isRecalculating ? 'Calculando...' : 'Recalcular Todos'}
          </Button>
          <p className="text-xs text-slate-400 text-right">Actualiza el score de todos los clientes<br/>basado en ingresos, interacciones y créditos</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <Flame className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Leads Calientes</p>
                <p className="text-3xl font-bold text-red-600">{hotLeads.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <TrendingUp className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Leads Tibios</p>
                <p className="text-3xl font-bold text-amber-600">{warmLeads.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Leads Fríos</p>
                <p className="text-3xl font-bold text-blue-600">{coldLeads.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leads Lists */}
      <Tabs defaultValue="hot" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="hot" className="gap-2">
            <Flame className="h-4 w-4" />
            Calientes ({hotLeads.length})
          </TabsTrigger>
          <TabsTrigger value="warm" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Tibios ({warmLeads.length})
          </TabsTrigger>
          <TabsTrigger value="cold" className="gap-2">
            <Zap className="h-4 w-4" />
            Fríos ({coldLeads.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hot">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base text-red-600 flex items-center gap-2">
                <Flame className="h-5 w-5" />
                Leads Calientes - Prioridad Alta
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingClients ? (
                <Skeleton className="h-64 w-full" />
              ) : hotLeads.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay leads calientes</p>
              ) : (
                renderLeadsList(hotLeads)
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="warm">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base text-amber-600 flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Leads Tibios - Seguimiento Activo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingClients ? (
                <Skeleton className="h-64 w-full" />
              ) : warmLeads.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay leads tibios</p>
              ) : (
                renderLeadsList(warmLeads)
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cold">
          <Card className="border-0 shadow-sm dark:bg-slate-800">
            <CardHeader>
              <CardTitle className="text-base text-blue-600 flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Leads Fríos - Nutrir
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingClients ? (
                <Skeleton className="h-64 w-full" />
              ) : coldLeads.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-8">No hay leads fríos</p>
              ) : (
                renderLeadsList(coldLeads)
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}