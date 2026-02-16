import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Eye, CheckCircle, Plus, Search, UserPlus, XCircle, Clipboard, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import AddTramiteDialog from '@/components/mesa/AddTramiteDialog';
import CreditFormDialog from '@/components/clients/CreditFormDialog';
import ClientFormDialog from '@/components/clients/ClientFormDialog';
import BitacoraDialog from '@/components/mesa/BitacoraDialog';
import ProtectedAction from '@/components/permissions/ProtectedAction';

export default function MesaControl() {
  const queryClient = useQueryClient();
  const [tramiteDialogOpen, setTramiteDialogOpen] = useState(false);
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [bitacoraDialogOpen, setBitacoraDialogOpen] = useState(false);
  const [selectedCreditForBitacora, setSelectedCreditForBitacora] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  React.useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date')
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list()
  });

  const updateCreditMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Credit.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const createCreditMutation = useMutation({
    mutationFn: (data) => base44.entities.Credit.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const createClientMutation = useMutation({
    mutationFn: (data) => base44.entities.Client.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] })
  });

  const handleAuthorize = async (credit) => {
    await updateCreditMutation.mutateAsync({
      id: credit.id,
      data: { 
        status: 'Autorizado',
        authorized_date: new Date().toISOString().split('T')[0]
      }
    });
  };

  const handleReject = async (credit) => {
    await updateCreditMutation.mutateAsync({
      id: credit.id,
      data: { status: 'Cancelado' }
    });
  };

  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setCreditDialogOpen(true);
  };

  const handleSaveCredit = async (data) => {
    await createCreditMutation.mutateAsync({
      ...data,
      registered_by: currentUser?.email || 'Desconocido'
    });
    setCreditDialogOpen(false);
    setSelectedClient(null);
  };

  const exportToCSV = () => {
    const headers = ['Fecha DE AUTORIZADO', 'Cliente', 'Teléfono', 'Producto', 'Modalidad', 'Monto', 'Plazo', 'CAT', 'Asesor', 'Financiera', 'COMPLEMENTO'];
    
    const rows = filteredCredits.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      const complemento = [
        credit.cfdi ? '✓CFD' : '',
        credit.pantallazo ? '✓PANT' : '',
        credit.guia ? '✓GUIA' : ''
      ].filter(Boolean).join('  ');
      
      return [
        credit.authorized_date ? formatDate(credit.authorized_date) : formatDate(credit.created_date),
        client?.full_name || '',
        client?.phone || '',
        credit.product_type || '',
        credit.modality || '',
        credit.amount || 0,
        credit.term_months || '',
        credit.cat ? `${credit.cat}%` : '',
        advisor?.name || '',
        credit.financiera || '',
        complemento
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `mesa_control_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleSaveClient = async (data) => {
    const newClient = await createClientMutation.mutateAsync(data);
    setClientDialogOpen(false);
    // Auto-open credit dialog for new client
    setSelectedClient(newClient);
    setCreditDialogOpen(true);
  };

  // Créditos en proceso (incluye "En espera de saldos" y "En Proceso")
  const creditsInProcess = credits.filter(c => c.status === 'En Proceso' || c.status === 'En espera de saldos');

  // Filter credits by search
  const filteredCredits = creditsInProcess.filter(credit => {
    if (!searchFilter) return true;
    const client = clients.find(c => c.id === credit.client_id);
    const query = searchFilter.toLowerCase();
    return client?.full_name?.toLowerCase().includes(query) ||
           client?.phone?.includes(query);
  });

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mesa de Control</h1>
          <p className="text-slate-500 dark:text-slate-400">Créditos en proceso de autorización</p>
        </div>
        <Button onClick={exportToCSV} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <Button 
          variant="outline"
          onClick={() => setTramiteDialogOpen(true)}
          className="border-2 border-slate-300 dark:border-slate-600"
        >
          <Plus className="h-4 w-4 mr-2" />
          Añadir trámite
          <div className="ml-2 flex items-center gap-1 px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded text-xs">
            <Search className="h-3 w-3" />
            Buscar cliente
          </div>
        </Button>

        <Button 
          variant="outline"
          onClick={() => setClientDialogOpen(true)}
          className="border-2 border-slate-300 dark:border-slate-600"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Nuevo cliente
        </Button>
      </div>

      {/* Search Filter */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Filtrar por nombre o teléfono..."
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          className="pl-10"
        />
      </div>

      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-600" />
            Créditos en Proceso ({filteredCredits.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : filteredCredits.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay créditos en proceso
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredits.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    
                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm">
                          {formatDate(credit.created_date)}
                        </TableCell>
                        <TableCell>
                          <Link 
                            to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}
                            className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                          >
                            {client?.full_name || 'Cliente'}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {credit.product_type || '-'}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(credit.amount)}
                        </TableCell>
                        <TableCell>{credit.term_months ? `${credit.term_months} meses` : '-'}</TableCell>
                        <TableCell>{credit.modality || '-'}</TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                        <TableCell>
                          <Badge className={credit.status === 'En espera de saldos' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}>
                            {credit.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                setSelectedCreditForBitacora(credit.id);
                                setBitacoraDialogOpen(true);
                              }}
                            >
                              <Clipboard className="h-4 w-4" />
                            </Button>
                            <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <ProtectedAction entity="credits" action="edit">
                             <Button 
                               variant="default" 
                               size="sm"
                               className="bg-emerald-600 hover:bg-emerald-700"
                               onClick={() => handleAuthorize(credit)}
                             >
                               <CheckCircle className="h-4 w-4 mr-1" />
                               Autorizar
                             </Button>
                            </ProtectedAction>
                            <ProtectedAction entity="credits" action="edit">
                             <Button 
                               variant="outline" 
                               size="sm"
                               className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                               onClick={() => handleReject(credit)}
                             >
                               <XCircle className="h-4 w-4 mr-1" />
                               Rechazar
                             </Button>
                            </ProtectedAction>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <AddTramiteDialog
        open={tramiteDialogOpen}
        onOpenChange={setTramiteDialogOpen}
        clients={clients}
        onSelectClient={handleSelectClient}
      />

      <CreditFormDialog
        open={creditDialogOpen}
        onOpenChange={setCreditDialogOpen}
        credit={null}
        clientId={selectedClient?.id}
        advisors={advisors}
        onSave={handleSaveCredit}
      />

      <ClientFormDialog
        open={clientDialogOpen}
        onOpenChange={setClientDialogOpen}
        client={null}
        onSave={handleSaveClient}
      />

      <BitacoraDialog
        open={bitacoraDialogOpen}
        onOpenChange={setBitacoraDialogOpen}
        creditId={selectedCreditForBitacora}
      />
    </div>
  );
}