import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { History, User, Calendar, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/components/utils/creditUtils';

export default function AuditHistory({ entityType, entityId }) {
  const { data: auditLogs = [], isLoading } = useQuery({
    queryKey: ['audit', entityType, entityId],
    queryFn: () => base44.entities.AuditLog.filter({ 
      entity_type: entityType, 
      entity_id: entityId 
    }, '-created_date')
  });

  const actionColors = {
    create: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    update: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    delete: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  };

  const actionLabels = {
    create: 'Creación',
    update: 'Actualización',
    delete: 'Eliminación'
  };

  const formatFieldName = (field) => {
    const fieldNames = {
      full_name: 'Nombre completo',
      phone: 'Teléfono',
      status: 'Estado',
      amount: 'Monto',
      priority: 'Prioridad',
      assigned_to: 'Asignado a',
      due_date: 'Fecha límite',
      title: 'Título',
      description: 'Descripción',
      role: 'Rol',
      permissions: 'Permisos',
      classification: 'Clasificación',
      lead_score: 'Puntuación',
      pipeline_stage: 'Etapa'
    };
    return fieldNames[field] || field;
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
          <History className="h-5 w-5 text-purple-600" />
          Historial de Cambios
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : auditLogs.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-center py-8 text-sm">
            No hay cambios registrados
          </p>
        ) : (
          <div className="space-y-4">
            {auditLogs.map((log) => (
              <div 
                key={log.id}
                className="border-l-4 border-purple-200 dark:border-purple-700 pl-4 py-2 bg-slate-50 dark:bg-slate-700/50 rounded-r-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge className={actionColors[log.action]}>
                      {actionLabels[log.action]}
                    </Badge>
                    <span className="text-sm font-medium dark:text-white">
                      {log.description}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(log.created_date)} {new Date(log.created_date).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 mb-2">
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    <span>{log.changed_by_name || log.changed_by}</span>
                  </div>
                </div>

                {log.changes && Object.keys(log.changes).length > 0 && (
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Cambios:</p>
                    {Object.entries(log.changes).map(([field, values]) => (
                      <div key={field} className="text-xs bg-white dark:bg-slate-800 p-2 rounded">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {formatFieldName(field)}:
                        </span>
                        <div className="ml-2 mt-1">
                          <span className="text-red-600 dark:text-red-400 line-through">
                            {formatValue(values.old)}
                          </span>
                          <span className="mx-2">→</span>
                          <span className="text-green-600 dark:text-green-400">
                            {formatValue(values.new)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}