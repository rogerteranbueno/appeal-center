import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, Download, Eye, CheckCircle, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';
import { exportToExcel, exportToPDF, exportToCSV } from '@/components/utils/exportUtils';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePermissions } from '@/components/permissions/usePermissions';

export default function Comisiones() {
  const queryClient = useQueryClient();
  const [confirmPaid, setConfirmPaid] = useState(null);
  const [deleteCredit, setDeleteCredit] = useState(null);
  const { can, isAdmin, isAsesor, currentUser } = usePermissions();
  const canDownloadReports = () => can('reports', 'download');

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

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const updateCreditMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Credit.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const deleteCreditMutation = useMutation({
    mutationFn: (id) => base44.entities.Credit.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const handleMarkAsPaid = async (credit) => {
    setConfirmPaid(credit);
  };

  const executeMarkAsPaid = async () => {
    if (confirmPaid) {
      await updateCreditMutation.mutateAsync({
        id: confirmPaid.id,
        data: { commission_status: 'Pagada' }
      });
      setConfirmPaid(null);
    }
  };

  const handleDeleteCredit = async () => {
    if (deleteCredit) {
      await deleteCreditMutation.mutateAsync(deleteCredit.id);
      setDeleteCredit(null);
    }
  };

  // Si el usuario es Asesor, filtrar solo sus comisiones
  const creditsForCommission = React.useMemo(() => {
    const authorized = credits.filter(c => c.status === 'Autorizado');
    if (!isAsesor || !currentUser) return authorized;
    const advisorRecord = advisors.find(a => a.email === currentUser.email || a.name === currentUser.full_name);
    if (!advisorRecord) return [];
    return authorized.filter(c => c.advisor_id === advisorRecord.id);
  }, [credits, isAsesor, currentUser, advisors]);

  const prepareExportData = () => {
    const headers = ['Fecha', 'Cliente', 'Guía', 'Pantallazo', 'CFDI', 'Modalidad', 'Producto', 'Monto', 'Plazo', 'CAT', 'Tasa', 'Financiera', 'Asesor'];
    const rows = creditsForCommission.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      
      return [
        formatDate(credit.created_date),
        client?.full_name || '',
        credit.guia ? 'Sí' : 'No',
        credit.pantallazo ? 'Sí' : 'No',
        credit.cfdi ? 'Sí' : 'No',
        credit.modality || '',
        credit.product_type || '',
        credit.amount || 0,
        credit.term_months || '',
        credit.cat ? `${credit.cat}%` : '',
        credit.tasa ? `${credit.tasa}%` : '',
        credit.financiera || '',
        advisor?.name || ''
      ];
    });

    return { headers, rows };
  };

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Comisiones</h1>
          <p className="text-slate-500 dark:text-slate-400">Control de pagos a asesores</p>
        </div>
        {canDownloadReports() && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => {
                const { headers, rows } = prepareExportData();
                exportToExcel(rows, headers, 'comisiones');
              }}>
                Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                const { headers, rows } = prepareExportData();
                exportToPDF(rows, headers, 'comisiones', 'Comisiones Pendientes');
              }}>
                PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                const { headers, rows } = prepareExportData();
                exportToCSV(rows, headers, 'comisiones');
              }}>
                CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 dark:text-white">
            <DollarSign className="h-5 w-5 text-amber-600" />
            Comisiones Pendientes ({creditsForCommission.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : creditsForCommission.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay comisiones pendientes
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Guía</TableHead>
                    <TableHead>Pantallazo</TableHead>
                    <TableHead>CFDI</TableHead>
                    <TableHead>Modalidad</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Plazo</TableHead>
                    <TableHead>CAT</TableHead>
                    <TableHead>Tasa</TableHead>
                    <TableHead>Financiera</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead>Comisión</TableHead>
                    <TableHead>Detalle</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {creditsForCommission.map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    const advisor = advisors.find(a => a.id === credit.advisor_id);
                    
                    return (
                      <TableRow key={credit.id}>
                        <TableCell className="text-sm">
                          {formatDate(credit.created_date)}
                        </TableCell>
                        <TableCell className="font-medium">
                          {client?.full_name || 'Cliente'}
                        </TableCell>
                        <TableCell>
                          <Checkbox checked={credit.guia} disabled />
                        </TableCell>
                        <TableCell>
                          <Checkbox checked={credit.pantallazo} disabled />
                        </TableCell>
                        <TableCell>
                          <Checkbox checked={credit.cfdi} disabled />
                        </TableCell>
                        <TableCell>{credit.modality || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{credit.product_type || '-'}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(credit.amount)}
                        </TableCell>
                        <TableCell>{credit.term_months ? `${credit.term_months}m` : '-'}</TableCell>
                        <TableCell>{credit.cat ? `${credit.cat}%` : '-'}</TableCell>
                        <TableCell>{credit.tasa ? `${credit.tasa}%` : '-'}</TableCell>
                        <TableCell>{credit.financiera || '-'}</TableCell>
                        <TableCell>{advisor?.name || '-'}</TableCell>
                        <TableCell>
                          <Button 
                            variant="default" 
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleMarkAsPaid(credit)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Pagada
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}>
                            <Button variant="link" size="sm" className="text-emerald-700">
                              Ver detalle
                            </Button>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setDeleteCredit(credit)}
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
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

      {/* Confirmation Dialog for Mark as Paid */}
      <AlertDialog open={!!confirmPaid} onOpenChange={() => setConfirmPaid(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Marcar comisión como pagada?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción marcará la comisión como pagada y moverá el crédito fuera de la lista de pendientes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={executeMarkAsPaid}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Credit Confirmation */}
      <AlertDialog open={!!deleteCredit} onOpenChange={() => setDeleteCredit(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar crédito?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente el crédito. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteCredit}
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