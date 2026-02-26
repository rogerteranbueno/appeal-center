import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TrendingUp, ArrowLeft, CheckCircle2, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency, formatDate, calculateOpportunityStatus } from '@/components/utils/creditUtils';

export default function Opportunities() {
  const [filter, setFilter] = useState('+24 meses pagando');
  const queryClient = useQueryClient();

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const updateCreditMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Credit.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const handleAttendOpportunity = async (credit, attended) => {
    await updateCreditMutation.mutateAsync({
      id: credit.id,
      data: {
        opportunity_attended: attended,
        opportunity_attended_by: attended ? (currentUser?.full_name || currentUser?.email) : null,
        opportunity_attended_date: attended ? new Date().toISOString().split('T')[0] : null
      }
    });
  };

  const creditsWithOpportunity = credits
    .filter(c => c.status === 'Autorizado')
    .map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const opportunity = calculateOpportunityStatus(credit);
      return { ...credit, client, opportunity };
    })
    .filter(c => c.opportunity && c.opportunity.status !== 'Activo');

  const filteredCredits = creditsWithOpportunity.filter(c => {
    if (filter === 'all') return true;
    return c.opportunity?.status === filter;
  });

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={createPageUrl('Dashboard')}>
          <button className="p-2 hover:bg-slate-100 rounded-lg">
            <ArrowLeft className="h-5 w-5" />
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Oportunidades</h1>
          <p className="text-slate-500">Clientes con oportunidades de seguimiento</p>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            Filtrar por oportunidad
          </CardTitle>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="+24 meses pagando">+24 meses pagando</SelectItem>
              <SelectItem value="+6 meses pagando">+6 meses pagando</SelectItem>
              <SelectItem value="Pronto a liquidar">Pronto a liquidar</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ) : filteredCredits.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay oportunidades con el filtro seleccionado
            </p>
          ) : (
            <div className="space-y-4">
              {filteredCredits.map(credit => (
                <div
                  key={credit.id}
                  className="p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Link 
                        to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}
                        className="font-medium text-emerald-700 hover:underline text-lg"
                      >
                        {credit.client?.full_name || 'Cliente'}
                      </Link>
                      {credit.client?.phone && (
                        <p className="text-sm text-slate-600 mt-0.5">{credit.client.phone}</p>
                      )}
                      <p className="text-sm text-slate-500 mt-1">
                        {credit.product_type || 'Crédito'} • {formatCurrency(credit.amount)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={credit.opportunity?.color}>
                          {credit.opportunity?.status}
                        </Badge>
                        {credit.end_date && (
                          <span className="text-xs text-slate-500">
                            Vence: {formatDate(credit.end_date)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`attended-${credit.id}`}
                          checked={credit.opportunity_attended}
                          onCheckedChange={(checked) => handleAttendOpportunity(credit, checked)}
                        />
                        <label 
                          htmlFor={`attended-${credit.id}`} 
                          className="text-sm text-slate-600 cursor-pointer"
                        >
                          Atendido
                        </label>
                      </div>
                      {credit.opportunity_attended && credit.opportunity_attended_by && (
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <User className="h-3 w-3" />
                          Última revisión: {credit.opportunity_attended_by}
                          {credit.opportunity_attended_date && (
                            <span>, {formatDate(credit.opportunity_attended_date)}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-sm text-slate-500 mt-4">
            {filteredCredits.length} oportunidad(es) encontrada(s)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}