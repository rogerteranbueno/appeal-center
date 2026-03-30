import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Plus, Loader2, LayoutGrid, Table as TableIcon, Download, FileSpreadsheet, FileText } from 'lucide-react';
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
import ClientsTable from '@/components/clients/ClientsTable';
import ClientFormDialog from '@/components/clients/ClientFormDialog';
import ClientPipeline from '@/components/clients/ClientPipeline';
import ProtectedAction from '@/components/permissions/ProtectedAction';
import { useAuditLog } from '@/components/audit/useAuditLog';
import ClientFilters from '@/components/clients/ClientFilters';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatCurrency } from '@/components/utils/creditUtils';
import { usePermissions } from '@/components/permissions/usePermissions';

export default function Clients() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [deleteClient, setDeleteClient] = useState(null);
  const [viewMode, setViewMode] = useState('table');
  const queryClient = useQueryClient();
  const { can, isAsesor, isAdmin, currentUser } = usePermissions();
  const [filters, setFilters] = useState({
    search: '',
    classification: 'all',
    financiera: 'all',
    convenio: 'all',
    dateFrom: '',
    dateTo: ''
  });

  const { data: allClients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('-created_date')
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date')
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  // Si el usuario es Asesor, solo puede ver clientes que tienen créditos con su nombre
  const clients = React.useMemo(() => {
    if (!isAsesor || !currentUser) return allClients;
    const advisorRecord = advisors.find(a => a.email === currentUser.email || a.name === currentUser.full_name);
    if (!advisorRecord) return [];
    const advisorClientIds = new Set(credits.filter(c => c.advisor_id === advisorRecord.id).map(c => c.client_id));
    return allClients.filter(c => advisorClientIds.has(c.id));
  }, [allClients, credits, advisors, isAsesor, currentUser]);

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const newClient = await base44.entities.Client.create(data);
      // Auto-create onboarding
      try {
        await base44.entities.ClientOnboarding.create({
          client_id: newClient.id,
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
      } catch (error) {
        console.log('Onboarding creation skipped');
      }
      return newClient;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Client.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const handleSave = async (data) => {
    if (editingClient) {
      await updateMutation.mutateAsync({ id: editingClient.id, data });
      return editingClient;
    } else {
      const newClient = await createMutation.mutateAsync(data);
      return newClient;
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (deleteClient) {
      await deleteMutation.mutateAsync(deleteClient.id);
      setDeleteClient(null);
    }
  };

  const handleOpenForm = () => {
    setEditingClient(null);
    setFormOpen(true);
  };

  // Apply filters
  const filteredClients = clients.filter(client => {
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const matchesSearch = 
        client.full_name?.toLowerCase().includes(search) ||
        client.phone?.includes(search) ||
        client.rfc?.toLowerCase().includes(search);
      if (!matchesSearch) return false;
    }

    if (filters.classification !== 'all' && client.classification !== filters.classification) {
      return false;
    }

    if (filters.financiera !== 'all') {
      const clientCredits = credits.filter(c => c.client_id === client.id);
      const hasFinanciera = clientCredits.some(c => c.financiera === filters.financiera);
      if (!hasFinanciera) return false;
    }

    if (filters.convenio !== 'all' && client.convenio !== filters.convenio) {
      return false;
    }

    if (filters.dateFrom) {
      const clientDate = new Date(client.created_date);
      const fromDate = new Date(filters.dateFrom);
      if (clientDate < fromDate) return false;
    }

    if (filters.dateTo) {
      const clientDate = new Date(client.created_date);
      const toDate = new Date(filters.dateTo);
      if (clientDate > toDate) return false;
    }

    return true;
  });

  const { data: allAccesses = [] } = useQuery({
    queryKey: ['client_accesses_export'],
    queryFn: () => base44.entities.ClientAccess.list()
  });

  const prepareClientExportData = () => {
    const headers = [
      'Nombre', 'Teléfono', 'Banco', 'Convenio', 'Ingreso', 'Clasificación', 'RFC', 'CURP', 'Fecha Registro',
      'Acceso - Plataforma', 'Acceso - Correo', 'Acceso - Contraseña Dependencia', 'Acceso - Contraseña Correo'
    ];
    const rows = filteredClients.map(client => {
      // Tomar el primer acceso del cliente (si tiene varios, el más reciente)
      const acceso = allAccesses.find(a => a.client_id === client.id);
      return [
        client.full_name || '',
        client.phone || '',
        client.bank || '',
        client.convenio || '',
        formatCurrency(client.income),
        client.classification || 'Regular',
        client.rfc || '',
        client.curp || '',
        new Date(client.created_date).toLocaleDateString('es-MX'),
        acceso?.platform || '',
        acceso?.email || '',
        acceso?.password || '',
        acceso?.comments || '',
      ];
    });
    return { headers, rows };
  };

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Clientes</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Gestión de clientes y seguimiento • {filteredClients.length} cliente(s)
          </p>
        </div>
        <div className="flex items-center gap-2">
          {can('reports', 'download') && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => {
                  const { headers, rows } = prepareClientExportData();
                  exportToExcel(rows, headers, 'clientes');
                }}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {
                  const { headers, rows } = prepareClientExportData();
                  exportToPDF(rows, headers, 'clientes', 'Listado de Clientes');
                }}>
                  <FileText className="h-4 w-4 mr-2" />
                  PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className={viewMode === 'table' ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}
            >
              <TableIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'pipeline' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('pipeline')}
              className={viewMode === 'pipeline' ? 'bg-white dark:bg-slate-700 shadow-sm' : ''}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          {can('clients', 'create') && (
            <Button onClick={handleOpenForm} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Cliente
            </Button>
          )}
        </div>
      </div>

      <ClientFilters filters={filters} setFilters={setFilters} credits={credits} />

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : viewMode === 'table' ? (
        <ClientsTable
          clients={filteredClients}
          credits={credits}
          onEdit={handleEdit}
          onDelete={setDeleteClient}
        />
      ) : (
        <ClientPipeline clients={filteredClients} />
      )}

      {/* Form Dialog */}
      <ClientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        client={editingClient}
        advisors={advisors}
        onSave={handleSave}
        allClients={allClients}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteClient} onOpenChange={() => setDeleteClient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente a "{deleteClient?.full_name}" y todos sus registros asociados.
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