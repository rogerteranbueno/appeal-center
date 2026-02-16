import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, Download, Eye, CheckCircle } from 'lucide-react';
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
import { formatCurrency, formatDate } from '@/components/utils/creditUtils';

export default function Comisiones() {
  const queryClient = useQueryClient();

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

  const handleCheckboxChange = async (credit, field, value) => {
    await updateCreditMutation.mutateAsync({
      id: credit.id,
      data: { [field]: value }
    });
  };

  const handleMarkAsPaid = async (credit) => {
    await updateCreditMutation.mutateAsync({
      id: credit.id,
      data: { commission_status: 'Pagada' }
    });
  };

  // Créditos autorizados con comisión pendiente
  const creditsForCommission = credits.filter(
    c => c.status === 'Autorizado' && c.commission_status === 'Pendiente'
  );

  const exportToExcel = () => {
    const headers = ['Fecha DE AUTORIZADO', 'Cliente', 'Teléfono', 'Producto', 'Modalidad', 'Monto', 'Plazo', 'CAT', 'Asesor', 'Financiera', 'COMPLEMENTO'];
    const rows = creditsForCommission.map(credit => {
      const client = clients.find(c => c.id === credit.client_id);
      const advisor = advisors.find(a => a.id === credit.advisor_id);
      const complemento = [
        credit.cfdi ? '✓CFD' : '',
        credit.pantallazo ? '✓PANT' : '',
        credit.guia ? '✓GUIA' : ''
      ].filter(Boolean).join('      ');
      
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

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `comisiones_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const isLoading = loadingClients || loadingCredits;
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Comisiones</h1>
          <p className="text-slate-500 dark:text-slate-400">Control de pagos a asesores</p>
        </div>
        {isAdmin && (
          <Button onClick={exportToExcel} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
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
                    <TableHead>Financiera</TableHead>
                    <TableHead>Asesor</TableHead>
                    <TableHead>Comisión</TableHead>
                    <TableHead>Detalle</TableHead>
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
                          <Checkbox
                            checked={credit.guia}
                            onCheckedChange={(checked) => handleCheckboxChange(credit, 'guia', checked)}
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            checked={credit.pantallazo}
                            onCheckedChange={(checked) => handleCheckboxChange(credit, 'pantallazo', checked)}
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            checked={credit.cfdi}
                            onCheckedChange={(checked) => handleCheckboxChange(credit, 'cfdi', checked)}
                          />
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
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}