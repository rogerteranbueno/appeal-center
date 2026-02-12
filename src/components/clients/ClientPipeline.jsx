import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, ArrowRight, Phone } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

const STAGES = [
  { key: 'Prospecto', label: 'Prospecto', color: 'bg-slate-100 border-slate-300' },
  { key: 'Interesado', label: 'Interesado', color: 'bg-blue-100 border-blue-300' },
  { key: 'Oferta', label: 'Oferta', color: 'bg-amber-100 border-amber-300' },
  { key: 'Contrato', label: 'Contrato', color: 'bg-purple-100 border-purple-300' },
  { key: 'Activo', label: 'Activo', color: 'bg-emerald-100 border-emerald-300' },
];

export default function ClientPipeline({ clients = [] }) {
  const queryClient = useQueryClient();

  const updateClientMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const handleDragStart = (e, client) => {
    e.dataTransfer.setData('clientId', client.id);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, stage) => {
    e.preventDefault();
    const clientId = e.dataTransfer.getData('clientId');
    if (clientId) {
      await updateClientMutation.mutateAsync({
        id: clientId,
        data: { pipeline_stage: stage }
      });
    }
  };

  const getClientsByStage = (stage) => {
    return clients.filter(c => (c.pipeline_stage || 'Prospecto') === stage);
  };

  return (
    <div className="grid grid-cols-5 gap-4 overflow-x-auto pb-4">
      {STAGES.map(stage => (
        <div
          key={stage.key}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, stage.key)}
          className={`min-w-[220px] rounded-lg border-2 ${stage.color} p-3`}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">{stage.label}</h3>
            <Badge variant="secondary" className="text-xs">
              {getClientsByStage(stage.key).length}
            </Badge>
          </div>
          
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {getClientsByStage(stage.key).map(client => (
                <div
                  key={client.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, client)}
                  className="bg-white rounded-lg p-3 shadow-sm cursor-move hover:shadow-md transition-shadow border"
                >
                  <Link to={createPageUrl(`ClientDetail?id=${client.id}`)}>
                    <div className="flex items-start gap-2">
                      <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4 text-slate-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{client.full_name}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {client.phone}
                        </p>
                      </div>
                    </div>
                  </Link>
                  {client.classification && client.classification !== 'Regular' && (
                    <Badge 
                      className={`mt-2 text-xs ${
                        client.classification === 'VIP' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {client.classification}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      ))}
    </div>
  );
}