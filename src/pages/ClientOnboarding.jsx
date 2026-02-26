import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Search, Clock, CheckCircle, Pause, User } from 'lucide-react';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ClientOnboarding() {
  const [search, setSearch] = useState('');
  const [selectedOnboarding, setSelectedOnboarding] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const queryClient = useQueryClient();

  const { data: onboardings = [], isLoading } = useQuery({
    queryKey: ['onboardings'],
    queryFn: () => base44.entities.ClientOnboarding.list('-created_date'),
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ClientOnboarding.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      const client = clients.find(c => c.id === data.client_id);
      setSelectedOnboarding(data);
      setSelectedClient(client);
    },
  });

  const statusColors = {
    'En Progreso': 'bg-blue-100 text-blue-800',
    'Completado': 'bg-emerald-100 text-emerald-800',
    'Pausado': 'bg-amber-100 text-amber-800',
  };

  const statusIcons = {
    'En Progreso': Clock,
    'Completado': CheckCircle,
    'Pausado': Pause,
  };

  const filteredOnboardings = onboardings.filter(onb => {
    if (!search) return true;
    const client = clients.find(c => c.id === onb.client_id);
    return client?.full_name?.toLowerCase().includes(search.toLowerCase());
  });

  const handleStartOnboarding = (clientId) => {
    createMutation.mutate({
      client_id: clientId,
      current_step: 1,
      status: 'En Progreso',
      started_date: new Date().toISOString(),
      steps_completed: {
        personal_info: false,
        financial_info: false,
        documents: false,
        initial_assessment: false,
        final_review: false,
      },
      documents_required: [],
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Onboarding de Clientes
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Gestiona el proceso de incorporación de nuevos clientes
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar por nombre de cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">En Progreso</p>
                <p className="text-2xl font-bold">
                  {onboardings.filter(o => o.status === 'En Progreso').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Completados</p>
                <p className="text-2xl font-bold">
                  {onboardings.filter(o => o.status === 'Completado').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <User className="h-6 w-6 text-slate-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Clientes</p>
                <p className="text-2xl font-bold">{onboardings.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onboardings List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredOnboardings.map(onb => {
          const client = clients.find(c => c.id === onb.client_id);
          const StatusIcon = statusIcons[onb.status];
          const completedSteps = Object.values(onb.steps_completed || {}).filter(Boolean).length;
          const progress = (completedSteps / 5) * 100;

          return (
            <Card key={onb.id} className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedOnboarding(onb);
                setSelectedClient(client);
              }}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{client?.full_name || 'Cliente'}</CardTitle>
                    <p className="text-sm text-slate-500">{client?.phone}</p>
                  </div>
                  <Badge className={statusColors[onb.status]}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {onb.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-500">Progreso</span>
                      <span className="font-medium">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-emerald-600 h-2 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Paso {onb.current_step} de 5</span>
                    <span>
                      Iniciado: {new Date(onb.started_date).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredOnboardings.length === 0 && (
        <Card className="p-12 text-center">
          <User className="h-12 w-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-700 mb-2">
            No hay procesos de onboarding
          </h3>
          <p className="text-slate-500">
            Los nuevos clientes aparecerán aquí una vez que se inicie su onboarding
          </p>
        </Card>
      )}

      {/* Onboarding Dialog */}
      <Dialog
        open={!!selectedOnboarding}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedOnboarding(null);
            setSelectedClient(null);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Onboarding - {selectedClient?.full_name}
            </DialogTitle>
          </DialogHeader>
          {selectedOnboarding && selectedClient && (
            <OnboardingWizard
              onboarding={selectedOnboarding}
              client={selectedClient}
              onUpdate={() => {
                queryClient.invalidateQueries({ queryKey: ['onboardings'] });
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}