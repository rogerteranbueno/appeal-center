import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Users, Target, DollarSign, Phone, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/components/utils/creditUtils';

export default function CRMDashboard() {
  const [timeRange, setTimeRange] = useState('30');

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: communications = [] } = useQuery({
    queryKey: ['communications'],
    queryFn: () => base44.entities.Communication.list('-created_date', 100)
  });

  const { data: opportunities = [] } = useQuery({
    queryKey: ['opportunities'],
    queryFn: () => base44.entities.Opportunity.list()
  });

  const filterByDate = (items, dateField = 'created_date') => {
    const days = parseInt(timeRange);
    const cutoff = new Date();
    cutoff.setDate(cutoff.setDate() - days);
    return items.filter(item => new Date(item[dateField]) >= cutoff);
  };

  const recentCommunications = filterByDate(communications);
  const totalOpportunityValue = opportunities.reduce((sum, o) => sum + (o.value || 0), 0);
  const wonOpportunities = opportunities.filter(o => o.stage === 'Ganado');
  const wonValue = wonOpportunities.reduce((sum, o) => sum + (o.value || 0), 0);

  const hotLeads = clients.filter(c => c.lead_temperature === 'Caliente');
  const avgLeadScore = clients.reduce((sum, c) => sum + (c.lead_score || 0), 0) / (clients.length || 1);

  const commByType = communications.reduce((acc, comm) => {
    acc[comm.type] = (acc[comm.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Panel CRM</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Gestión de relaciones con clientes y oportunidades
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Últimos 7 días</SelectItem>
            <SelectItem value="30">Últimos 30 días</SelectItem>
            <SelectItem value="90">Últimos 90 días</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Clientes Totales</p>
                <p className="text-3xl font-bold dark:text-white">{clients.length}</p>
                <p className="text-xs text-emerald-600 mt-1">{hotLeads.length} leads calientes</p>
              </div>
              <Users className="h-10 w-10 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Oportunidades</p>
                <p className="text-3xl font-bold dark:text-white">{opportunities.length}</p>
                <p className="text-xs text-slate-500 mt-1">{formatCurrency(totalOpportunityValue)}</p>
              </div>
              <Target className="h-10 w-10 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Ganados</p>
                <p className="text-3xl font-bold text-emerald-600">{wonOpportunities.length}</p>
                <p className="text-xs text-slate-500 mt-1">{formatCurrency(wonValue)}</p>
              </div>
              <DollarSign className="h-10 w-10 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Comunicaciones</p>
                <p className="text-3xl font-bold dark:text-white">{recentCommunications.length}</p>
                <p className="text-xs text-slate-500 mt-1">Últimos {timeRange} días</p>
              </div>
              <Phone className="h-10 w-10 text-amber-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Communications by Type */}
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="text-base dark:text-white">Comunicaciones por Tipo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(commByType).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm dark:text-slate-300">{type}</span>
                  <Badge variant="outline">{count}</Badge>
                </div>
              ))}
              {Object.keys(commByType).length === 0 && (
                <p className="text-slate-500 text-sm text-center py-4">
                  No hay comunicaciones
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Opportunities */}
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="text-base dark:text-white">Top Oportunidades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {opportunities
                .filter(o => o.stage !== 'Ganado' && o.stage !== 'Perdido')
                .sort((a, b) => (b.value || 0) - (a.value || 0))
                .slice(0, 5)
                .map((opp) => (
                  <div key={opp.id} className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate dark:text-white">{opp.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{opp.stage}</p>
                    </div>
                    <p className="text-sm font-bold text-emerald-600 ml-2">
                      {formatCurrency(opp.value)}
                    </p>
                  </div>
                ))}
              {opportunities.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-4">
                  No hay oportunidades activas
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Communications */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-base dark:text-white">Comunicaciones Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {communications.slice(0, 10).map((comm) => (
              <div key={comm.id} className="flex items-start gap-3 p-3 border rounded-lg dark:border-slate-700">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  {comm.type === 'Email' ? <Mail className="h-4 w-4 text-blue-600" /> : <Phone className="h-4 w-4 text-blue-600" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm dark:text-white">{comm.subject}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {comm.type} • {comm.created_by}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">{comm.outcome}</Badge>
              </div>
            ))}
            {communications.length === 0 && (
              <p className="text-slate-500 text-center py-8">
                No hay comunicaciones registradas
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}