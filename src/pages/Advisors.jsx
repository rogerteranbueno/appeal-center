import React, { useState, useMemo } from 'react';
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
  Loader2,
  Users,
  Award,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import AdvisorFormDialog from '@/components/advisors/AdvisorFormDialog';
import AdvisorsListView from '@/components/advisors/AdvisorsListView';
import { formatCurrency } from '@/components/utils/creditUtils';
import { Input } from '@/components/ui/input';

const classificationColors = {
  'Oro': 'bg-amber-400 text-amber-900',
  'Plata': 'bg-slate-300 text-slate-800',
  'Bronce': 'bg-amber-700 text-white'
};

export default function Advisors() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingAdvisor, setEditingAdvisor] = useState(null);
  const [deleteAdvisor, setDeleteAdvisor] = useState(null);
  const [expandedCoordinators, setExpandedCoordinators] = useState({});
  const [viewMode, setViewMode] = useState('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  const { data: advisors = [], isLoading: loadingAdvisors } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list('-created_date')
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list()
  });

  // Auto update advisor status based on sales
  React.useEffect(() => {
    const updateAdvisorStatus = async () => {
      const twoMonthsAgo = new Date();
      twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

      for (const advisor of advisors) {
        const advisorCredits = credits.filter(c => c.advisor_id === advisor.id);
        const recentCredits = advisorCredits.filter(c => {
          const createdDate = new Date(c.created_date);
          return createdDate >= twoMonthsAgo;
        });

        const shouldBeActive = recentCredits.length > 0;
        
        if (advisor.active !== shouldBeActive) {
          await updateMutation.mutateAsync({
            id: advisor.id,
            data: { active: shouldBeActive }
          });
        }
      }
    };

    if (advisors.length > 0 && credits.length > 0) {
      updateAdvisorStatus();
    }
  }, [advisors.length, credits.length]);

  // Filter advisors by search
  const searchFilteredAdvisors = searchQuery
    ? advisors.filter(a => a.name?.toLowerCase().includes(searchQuery.toLowerCase()))
    : advisors;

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

  // Calculate advisor stats and classification
  const getAdvisorStats = (advisorId) => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const advisorCredits = credits.filter(c => c.advisor_id === advisorId);
    const authorizedCredits = advisorCredits.filter(c => c.status === 'Autorizado');
    
    // Monthly authorized amount
    const monthlyCredits = authorizedCredits.filter(c => {
      const date = new Date(c.created_date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    const monthlyAmount = monthlyCredits.reduce((sum, c) => sum + (c.amount || 0), 0);
    const totalAmount = authorizedCredits.reduce((sum, c) => sum + (c.amount || 0), 0);
    
    // Classification based on monthly sales
    let classification = 'Bronce';
    if (monthlyAmount >= 401000) {
      classification = 'Oro';
    } else if (monthlyAmount >= 251000) {
      classification = 'Plata';
    }
    
    return {
      totalCredits: advisorCredits.length,
      authorizedCredits: authorizedCredits.length,
      totalAmount,
      monthlyAmount,
      classification
    };
  };

  // Separate coordinators and regular advisors
  const coordinators = useMemo(() => 
    searchFilteredAdvisors.filter(a => a.is_coordinator), [searchFilteredAdvisors]);
  
  const independentAdvisors = useMemo(() => 
    searchFilteredAdvisors.filter(a => !a.is_coordinator && !a.coordinator_id), [searchFilteredAdvisors]);

  const getTeamMembers = (coordinatorId) => 
    advisors.filter(a => a.coordinator_id === coordinatorId);

  const toggleCoordinator = (id) => {
    setExpandedCoordinators(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const renderAdvisorCard = (advisor, isTeamMember = false) => {
    const stats = getAdvisorStats(advisor.id);
    
    return (
      <Card 
        key={advisor.id} 
        className={`border-0 shadow-sm hover:shadow-md transition-shadow dark:bg-slate-800 ${isTeamMember ? 'ml-8 border-l-4 border-l-emerald-500' : ''}`}
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg dark:text-white">{advisor.name}</CardTitle>
              <div className="flex gap-2 mt-2">
                <Badge 
                  className={advisor.active !== false 
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' 
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                  }
                >
                  {advisor.active !== false ? 'Activo' : 'Inactivo'}
                </Badge>
                <Badge className={classificationColors[stats.classification]}>
                  <Award className="h-3 w-3 mr-1" />
                  {stats.classification}
                </Badge>
                {advisor.is_coordinator && (
                  <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                    <Users className="h-3 w-3 mr-1" />
                    Coordinador
                  </Badge>
                )}
              </div>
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
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Phone className="h-4 w-4" />
                {advisor.phone}
              </div>
            )}
            {advisor.email && (
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Mail className="h-4 w-4" />
                {advisor.email}
              </div>
            )}
            {advisor.location && (
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <MapPin className="h-4 w-4" />
                {advisor.location}
              </div>
            )}
          </div>

          <div className="pt-4 border-t dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="h-4 w-4 text-emerald-600" />
              <span className="font-medium text-sm dark:text-white">Estadísticas</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-3">
                <p className="text-slate-500 dark:text-slate-400">Créditos totales</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{stats.totalCredits}</p>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3">
                <p className="text-slate-500 dark:text-slate-400">Autorizados</p>
                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400">{stats.authorizedCredits}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                <p className="text-slate-500 dark:text-slate-400">Este mes</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{formatCurrency(stats.monthlyAmount)}</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
                <p className="text-slate-500 dark:text-slate-400">Total colocado</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{formatCurrency(stats.totalAmount)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const isLoading = loadingAdvisors || loadingCredits;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Asesores</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gestión del equipo de asesores</p>
        </div>
        <div className="flex gap-2">
          <div className="flex border rounded-lg">
            <Button
              variant={viewMode === 'cards' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('cards')}
              className={viewMode === 'cards' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className={viewMode === 'list' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={handleOpenForm} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Asesor
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar asesor por nombre..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Todos ({searchFilteredAdvisors.length})</TabsTrigger>
          <TabsTrigger value="coordinators">Coordinadores ({coordinators.length})</TabsTrigger>
          <TabsTrigger value="independent">Independientes ({independentAdvisors.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-64 w-full" />)}
            </div>
          ) : searchFilteredAdvisors.length === 0 ? (
            <Card className="border-0 shadow-sm dark:bg-slate-800">
              <CardContent className="text-center py-12">
                <p className="text-slate-500 dark:text-slate-400">
                  {searchQuery ? 'No se encontraron asesores' : 'No hay asesores registrados'}
                </p>
                {!searchQuery && (
                  <Button onClick={handleOpenForm} variant="link" className="mt-2">
                    Agregar el primer asesor
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : viewMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchFilteredAdvisors.map((advisor) => renderAdvisorCard(advisor))}
            </div>
          ) : (
            <AdvisorsListView
              advisors={searchFilteredAdvisors}
              getAdvisorStats={getAdvisorStats}
              onEdit={handleEdit}
              onDelete={setDeleteAdvisor}
            />
          )}
        </TabsContent>

        <TabsContent value="coordinators">
          {coordinators.length === 0 ? (
            <Card className="border-0 shadow-sm dark:bg-slate-800">
              <CardContent className="text-center py-12">
                <p className="text-slate-500 dark:text-slate-400">No hay coordinadores registrados</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {coordinators.map((coordinator) => {
                const teamMembers = getTeamMembers(coordinator.id);
                const isExpanded = expandedCoordinators[coordinator.id];
                
                return (
                  <Collapsible key={coordinator.id} open={isExpanded}>
                    <div className="space-y-3">
                      <CollapsibleTrigger asChild>
                        <div 
                          className="cursor-pointer"
                          onClick={() => toggleCoordinator(coordinator.id)}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            {isExpanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              Equipo de {coordinator.name} ({teamMembers.length} asesores)
                            </span>
                          </div>
                          {renderAdvisorCard(coordinator)}
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                          {teamMembers.map(member => renderAdvisorCard(member, true))}
                        </div>
                        {teamMembers.length === 0 && (
                          <p className="text-slate-500 dark:text-slate-400 text-sm ml-8 py-4">
                            No hay asesores asignados a este coordinador
                          </p>
                        )}
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="independent">
          {independentAdvisors.length === 0 ? (
            <Card className="border-0 shadow-sm dark:bg-slate-800">
              <CardContent className="text-center py-12">
                <p className="text-slate-500 dark:text-slate-400">No hay asesores independientes</p>
              </CardContent>
            </Card>
          ) : viewMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {independentAdvisors.map((advisor) => renderAdvisorCard(advisor))}
            </div>
          ) : (
            <AdvisorsListView
              advisors={independentAdvisors}
              getAdvisorStats={getAdvisorStats}
              onEdit={handleEdit}
              onDelete={setDeleteAdvisor}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <AdvisorFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        advisor={editingAdvisor}
        advisors={advisors}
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