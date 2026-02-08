import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  MapPin, 
  Phone, 
  Mail,
  CreditCard,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import AdvisorFormDialog from '@/components/advisors/AdvisorFormDialog';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';

export default function Advisors() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingAdvisor, setEditingAdvisor] = useState(null);
  const [deleteAdvisor, setDeleteAdvisor] = useState(null);
  const queryClient = useQueryClient();

  const { data: advisors = [], isLoading: loadingAdvisors } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list('-created_date')
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Advisor.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['advisors'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Advisor.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['advisors'] })
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Advisor.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['advisors'] })
  });

  const handleSave = async (data) => {
    if (editingAdvisor) {
      await updateMutation.mutateAsync({ id: editingAdvisor.id, data });
    } else {
      await createMutation.mutateAsync(data);
    }
    setEditingAdvisor(null);
  };

  const handleEdit = (advisor) => {
    setEditingAdvisor(advisor);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (deleteAdvisor) {
      await deleteMutation.mutateAsync(deleteAdvisor.id);
      setDeleteAdvisor(null);
    }
  };

  const handleOpenForm = () => {
    setEditingAdvisor(null);
    setFormOpen(true);
  };

  // Calculate advisor stats
  const getAdvisorStats = (advisorId) => {
    const advisorCredits = credits.filter(c => c.advisor_id === advisorId);
    const totalAmount = advisorCredits.reduce((sum, c) => sum + (c.amount || 0), 0);
    const authorizedCredits = advisorCredits.filter(c => c.status === 'Autorizado');
    
    return {
      totalCredits: advisorCredits.length,
      authorizedCredits: authorizedCredits.length,
      totalAmount
    };
  };

  const isLoading = loadingAdvisors || loadingCredits;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asesores</h1>
          <p className="text-slate-500 mt-1">Gestión del equipo de asesores</p>
        </div>
        <Button onClick={handleOpenForm} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Asesor
        </Button>
      </div>

      {/* Advisors Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      ) : advisors.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-12">
            <p className="text-slate-500">No hay asesores registrados</p>
            <Button onClick={handleOpenForm} variant="link" className="mt-2">
              Agregar el primer asesor
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {advisors.map((advisor) => {
            const stats = getAdvisorStats(advisor.id);
            
            return (
              <Card key={advisor.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{advisor.name}</CardTitle>
                      <Badge 
                        className={advisor.active !== false 
                          ? 'bg-emerald-100 text-emerald-800 mt-2' 
                          : 'bg-slate-100 text-slate-600 mt-2'
                        }
                      >
                        {advisor.active !== false ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleEdit(advisor)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setDeleteAdvisor(advisor)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    {advisor.phone && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="h-4 w-4" />
                        {advisor.phone}
                      </div>
                    )}
                    {advisor.email && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="h-4 w-4" />
                        {advisor.email}
                      </div>
                    )}
                    {advisor.location && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin className="h-4 w-4" />
                        {advisor.location}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 mb-3">
                      <CreditCard className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium text-sm">Estadísticas</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-slate-500">Créditos totales</p>
                        <p className="text-xl font-bold text-slate-900">{stats.totalCredits}</p>
                      </div>
                      <div className="bg-emerald-50 rounded-lg p-3">
                        <p className="text-slate-500">Autorizados</p>
                        <p className="text-xl font-bold text-emerald-700">{stats.authorizedCredits}</p>
                      </div>
                      <div className="col-span-2 bg-blue-50 rounded-lg p-3">
                        <p className="text-slate-500">Monto total colocado</p>
                        <p className="text-xl font-bold text-blue-700">{formatCurrency(stats.totalAmount)}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Form Dialog */}
      <AdvisorFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        advisor={editingAdvisor}
        onSave={handleSave}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteAdvisor} onOpenChange={() => setDeleteAdvisor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar asesor?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente a "{deleteAdvisor?.name}". Los créditos asociados no se eliminarán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}