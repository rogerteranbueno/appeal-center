import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Calendar, 
  Building2,
  DollarSign,
  FileText,
  Key,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  Briefcase,
  Sparkles,
  Clipboard,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  History,
  Lock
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
import { formatCurrency, formatDate, calculateOpportunityStatus } from '@/components/utils/creditUtils';
import AccessFormDialog from '@/components/clients/AccessFormDialog';
import CreditFormDialog from '@/components/clients/CreditFormDialog';
import BitacoraDialog from '@/components/mesa/BitacoraDialog';
import DocumentsSection from '@/components/clients/DocumentsSection';
import RemindersWidget from '@/components/reminders/RemindersWidget';
import { AISuggestProduct } from '@/components/ai/AISuggestions';
import LeadScoringPanel from '@/components/leads/LeadScoringPanel';
import CreditContractGenerator from '@/components/credits/CreditContractGenerator';
import CommunicationHistory from '@/components/crm/CommunicationHistory';
import OpportunitiesPanel from '@/components/crm/OpportunitiesPanel';
import AIActionSuggestions from '@/components/ai/AIActionSuggestions';
import ContentGenerator from '@/components/ai/ContentGenerator';
import AuditHistory from '@/components/audit/AuditHistory';
import { useAuditLog } from '@/components/audit/useAuditLog';
import { usePermissions } from '@/components/permissions/usePermissions';
import { UserPlus } from 'lucide-react';

export default function ClientDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get('id');
  const queryClient = useQueryClient();
  const { logChange } = useAuditLog();
  const { can, isAdmin, isAsesor, currentUser } = usePermissions();

  const [accessFormOpen, setAccessFormOpen] = useState(false);
  const [creditFormOpen, setCreditFormOpen] = useState(false);
  const [editingAccess, setEditingAccess] = useState(null);
  const [editingCredit, setEditingCredit] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showPasswords, setShowPasswords] = useState({});
  const [bitacoraDialogOpen, setBitacoraDialogOpen] = useState(false);
  const [selectedCreditForBitacora, setSelectedCreditForBitacora] = useState(null);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [selectedCreditForContract, setSelectedCreditForContract] = useState(null);
  const [scoringExpanded, setScoringExpanded] = useState(false);

  const { data: client, isLoading: loadingClient } = useQuery({
    queryKey: ['client', clientId],
    queryFn: async () => {
      const clients = await base44.entities.Client.filter({ id: clientId });
      return clients[0];
    },
    enabled: !!clientId
  });

  const { data: accesses = [], isLoading: loadingAccesses } = useQuery({
    queryKey: ['accesses', clientId],
    queryFn: () => base44.entities.ClientAccess.filter({ client_id: clientId }, '-updated_date'),
    enabled: !!clientId
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits', clientId],
    queryFn: () => base44.entities.Credit.filter({ client_id: clientId }, 'created_date'),
    enabled: !!clientId
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  // Asesor: verificar que este cliente le pertenece
  const myAdvisor = useMemo(() => {
    if (!isAsesor || !currentUser || advisors.length === 0) return null;
    return advisors.find(a => a.email === currentUser.email || a.name === currentUser.full_name) || null;
  }, [isAsesor, currentUser, advisors]);

  const isMyClient = !isAsesor || (myAdvisor && client?.advisor_id === myAdvisor.id);

  const { data: communications = [] } = useQuery({
    queryKey: ['communications', clientId],
    queryFn: () => base44.entities.Communication.filter({ client_id: clientId }, '-created_date'),
    enabled: !!clientId
  });

  const { data: opportunities = [] } = useQuery({
    queryKey: ['opportunities', clientId],
    queryFn: () => base44.entities.Opportunity.filter({ client_id: clientId }),
    enabled: !!clientId
  });

  // Mutations
  const createAccessMutation = useMutation({
    mutationFn: (data) => base44.entities.ClientAccess.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accesses', clientId] })
  });

  const updateAccessMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ClientAccess.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accesses', clientId] })
  });

  const deleteAccessMutation = useMutation({
    mutationFn: (id) => base44.entities.ClientAccess.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['accesses', clientId] })
  });

  const createCreditMutation = useMutation({
    mutationFn: (data) => base44.entities.Credit.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits', clientId] })
  });

  const updateCreditMutation = useMutation({
    mutationFn: async ({ id, data, oldData }) => {
      const result = await base44.entities.Credit.update(id, data);
      await logChange('Credit', id, 'update', oldData, data);
      return result;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits', clientId] })
  });

  const deleteCreditMutation = useMutation({
    mutationFn: (id) => base44.entities.Credit.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits', clientId] })
  });

  const handleSaveAccess = async (data) => {
    if (editingAccess) {
      await updateAccessMutation.mutateAsync({ id: editingAccess.id, data });
    } else {
      await createAccessMutation.mutateAsync(data);
    }
    setEditingAccess(null);
  };

  const handleSaveCredit = async (data) => {
    if (editingCredit) {
      await updateCreditMutation.mutateAsync({ id: editingCredit.id, data, oldData: editingCredit });
    } else {
      const newCredit = await createCreditMutation.mutateAsync(data);
      await logChange('Credit', newCredit.id, 'create', null, data);
    }
    setEditingCredit(null);
  };

  const handleDelete = async () => {
    if (deleteItem?.type === 'access') {
      await deleteAccessMutation.mutateAsync(deleteItem.id);
    } else if (deleteItem?.type === 'credit') {
      await deleteCreditMutation.mutateAsync(deleteItem.id);
    }
    setDeleteItem(null);
  };

  const classificationColors = {
    Nuevo: 'bg-blue-100 text-blue-800',
    VIP: 'bg-amber-100 text-amber-800',
    Regular: 'bg-slate-100 text-slate-700',
    Blacklist: 'bg-red-100 text-red-800'
  };

  const statusColors = {
    'En Proceso': 'bg-blue-100 text-blue-800',
    'Autorizado': 'bg-emerald-100 text-emerald-800',
    'Cancelado': 'bg-red-100 text-red-800'
  };

  const commissionColors = {
    'Pendiente': 'bg-amber-100 text-amber-800',
    'Pagada': 'bg-emerald-100 text-emerald-800'
  };

  if (loadingClient) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Cliente no encontrado</p>
        <Link to={createPageUrl('Clients')}>
          <Button variant="link" className="mt-2">Volver a clientes</Button>
        </Link>
      </div>
    );
  }

  // Si es asesor y el cliente no le pertenece, bloquear acceso
  if (isAsesor && myAdvisor && !isMyClient) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">No tienes acceso a este cliente.</p>
        <Link to={createPageUrl('Clients')}>
          <Button variant="link" className="mt-2">Volver a mis clientes</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to={createPageUrl('Clients')}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{client.full_name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge className={classificationColors[client.classification]}>
              {client.classification || 'Regular'}
            </Badge>
          </div>
        </div>
      </div>

      {/* Lead Scoring - Collapsible */}
      {client.pipeline_stage !== 'Activo' && (
        <div className="border rounded-lg bg-white dark:bg-slate-800">
          <button
            onClick={() => setScoringExpanded(!scoringExpanded)}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <span className="font-semibold text-slate-900 dark:text-white">Scoring de Lead</span>
            </div>
            {scoringExpanded ? (
              <ChevronUp className="h-5 w-5 text-slate-400" />
            ) : (
              <ChevronDown className="h-5 w-5 text-slate-400" />
            )}
          </button>
          {scoringExpanded && (
            <div className="p-4 border-t">
              <LeadScoringPanel client={client} />
            </div>
          )}
        </div>
      )}

      {/* Client Info Card */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <User className="h-5 w-5 text-emerald-600" />
            Información del Cliente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">Teléfono</p>
                <p className="font-medium">{client.phone || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">Fecha de nacimiento</p>
                <p className="font-medium">{formatDate(client.birth_date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">Banco</p>
                <p className="font-medium">{client.bank || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <DollarSign className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">Ingreso ({client.income_frequency || 'Quincenal'})</p>
                <p className="font-medium">{formatCurrency(client.income)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">RFC</p>
                <p className="font-medium font-mono">{client.rfc || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">CURP</p>
                <p className="font-medium font-mono">{client.curp || '-'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Briefcase className="h-5 w-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-sm text-slate-500">Convenio</p>
                <p className="font-medium">{client.convenio || '-'}</p>
              </div>
            </div>
          </div>
          {client.notes && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-slate-500 mb-2">Notas</p>
              <p className="text-slate-700">{client.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="credits" className="space-y-4">
        <TabsList>
          <TabsTrigger value="credits" className="gap-2">
            <CreditCard className="h-4 w-4" />
            Créditos ({credits.length})
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="accesses" className="gap-2">
              <Key className="h-4 w-4" />
              Accesos ({accesses.length})
            </TabsTrigger>
          )}
          <TabsTrigger value="documents" className="gap-2">
            <FileText className="h-4 w-4" />
            Documentos
          </TabsTrigger>
          <TabsTrigger value="reminders" className="gap-2">
            <Calendar className="h-4 w-4" />
            Recordatorios
          </TabsTrigger>
          <TabsTrigger value="communications" className="gap-2">
            <Phone className="h-4 w-4" />
            Comunicaciones
          </TabsTrigger>
          <TabsTrigger value="opportunities" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Oportunidades
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2">
            <History className="h-4 w-4" />
            Historial
          </TabsTrigger>
          </TabsList>

        {/* Credits Tab */}
        <TabsContent value="credits">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Historial de Créditos</CardTitle>
              <div className="flex gap-2">
                {can('credits', 'create') && (
                  <Button 
                    onClick={() => { setEditingCredit(null); setCreditFormOpen(true); }}
                    className="bg-emerald-600 hover:bg-emerald-700"
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nuevo Crédito
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent>
              {loadingCredits ? (
                <div className="space-y-4">
                  {[1,2].map(i => <Skeleton key={i} className="h-32 w-full" />)}
                </div>
              ) : credits.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No hay créditos registrados</p>
              ) : (
                <div className="space-y-4">
                  {credits.map((credit, index) => {
                    const opportunity = credit.status === 'Autorizado' ? calculateOpportunityStatus(credit) : null;
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    
                    return (
                      <div key={credit.id} className="p-4 border rounded-lg hover:bg-slate-50">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-slate-500">#{index + 1}</span>
                              <h4 className="font-semibold">{credit.product_type || 'Crédito'}</h4>
                            </div>
                            <p className="text-2xl font-bold text-emerald-700 mt-1">
                              {formatCurrency(credit.amount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {can('credits', 'edit') && (credit.status === 'En Proceso' || credit.status === 'En espera de saldos') && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => { 
                                  setSelectedCreditForBitacora(credit.id); 
                                  setBitacoraDialogOpen(true); 
                                }}
                              >
                                <Clipboard className="h-4 w-4 mr-1" />
                                Bitácora
                              </Button>
                            )}
                            {credit.status === 'Autorizado' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => { 
                                  setSelectedCreditForContract(credit); 
                                  setContractDialogOpen(true); 
                                }}
                                className="border-purple-200 text-purple-700 hover:bg-purple-50"
                              >
                                <Sparkles className="h-4 w-4 mr-1" />
                                Contrato IA
                              </Button>
                            )}
                            {can('credits', 'edit') && (
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => { setEditingCredit(credit); setCreditFormOpen(true); }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            )}
                            {can('credits', 'delete') && (
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => setDeleteItem({ type: 'credit', id: credit.id, name: credit.product_type })}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-3">
                          <Badge className={statusColors[credit.status]}>{credit.status}</Badge>
                          {opportunity && (
                            <Badge className={opportunity.color}>{opportunity.status}</Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-slate-500">Plazo</p>
                            <p className="font-medium">{credit.term_months ? `${credit.term_months} meses` : '-'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Financiera</p>
                            <p className="font-medium">{credit.financiera || '-'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Modalidad</p>
                            <p className="font-medium">{credit.modality || '-'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Asesor</p>
                            <p className="font-medium">{advisor?.name || '-'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Inicio</p>
                            <p className="font-medium">{formatDate(credit.start_date)}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Autorizado</p>
                            <p className="font-medium">{formatDate(credit.authorized_date)}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">CAT</p>
                            <p className="font-medium">{credit.cat ? `${credit.cat}%` : '-'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Tasa</p>
                            <p className="font-medium">{credit.tasa ? `${credit.tasa}%` : '-'}</p>
                          </div>
                          <div>
                            <p className="text-slate-500">Descuento</p>
                            <p className="font-medium">{formatCurrency(credit.discount)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <DocumentsSection clientId={clientId} />
        </TabsContent>

        {/* Reminders Tab */}
        <TabsContent value="reminders">
          <RemindersWidget clientId={clientId} />
        </TabsContent>

        {/* Communications Tab */}
        <TabsContent value="communications">
          <CommunicationHistory clientId={clientId} />
        </TabsContent>

        {/* Opportunities Tab */}
        <TabsContent value="opportunities">
          <OpportunitiesPanel clientId={clientId} />
        </TabsContent>

        {/* Audit Tab */}
        <TabsContent value="audit">
          <AuditHistory entityType="Client" entityId={clientId} />
        </TabsContent>

        {/* Accesses Tab - Solo Admin */}
        <TabsContent value="accesses">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Registros de Acceso</CardTitle>
              {isAdmin && (
                <Button 
                  onClick={() => { setEditingAccess(null); setAccessFormOpen(true); }}
                  className="bg-emerald-600 hover:bg-emerald-700"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Acceso
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {loadingAccesses ? (
                <div className="space-y-4">
                  {[1,2].map(i => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
              ) : accesses.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No hay accesos registrados</p>
              ) : (
                <div className="space-y-4">
                  {accesses.map((access) => (
                    <div key={access.id} className="p-4 border rounded-lg hover:bg-slate-50">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{access.platform || 'Sin plataforma'}</h4>
                          <p className="text-sm text-slate-500">
                            Actualizado: {formatDate(access.updated_date)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => { setEditingAccess(access); setAccessFormOpen(true); }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setDeleteItem({ type: 'access', id: access.id, name: access.platform })}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500">NSS / No. Empleado</p>
                          <p className="font-medium font-mono">{access.nss_employee_id || '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Email</p>
                          <p className="font-medium">{access.email || '-'}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Contraseña</p>
                          {isAdmin ? (
                            <div className="flex items-center gap-2">
                              <p className="font-medium font-mono">
                                {showPasswords[access.id] ? access.password : '••••••••'}
                              </p>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => setShowPasswords({
                                  ...showPasswords,
                                  [access.id]: !showPasswords[access.id]
                                })}
                              >
                                {showPasswords[access.id] 
                                  ? <EyeOff className="h-3 w-3" />
                                  : <Eye className="h-3 w-3" />
                                }
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-slate-400">
                              <Lock className="h-3 w-3" />
                              <span className="text-xs">Solo el administrador puede ver esta información</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {access.comments && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-sm text-slate-500">{access.comments}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AccessFormDialog
        open={accessFormOpen}
        onOpenChange={setAccessFormOpen}
        access={editingAccess}
        clientId={clientId}
        onSave={handleSaveAccess}
      />

      <CreditFormDialog
        open={creditFormOpen}
        onOpenChange={setCreditFormOpen}
        credit={editingCredit}
        clientId={clientId}
        advisors={advisors}
        onSave={handleSaveCredit}
      />

      <BitacoraDialog
        open={bitacoraDialogOpen}
        onOpenChange={setBitacoraDialogOpen}
        creditId={selectedCreditForBitacora}
      />

      {client && selectedCreditForContract && (
        <CreditContractGenerator
          open={contractDialogOpen}
          onOpenChange={setContractDialogOpen}
          client={client}
          credit={selectedCreditForContract}
        />
      )}

      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar registro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente "{deleteItem?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}