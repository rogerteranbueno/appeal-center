import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Eye, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

export default function MesaControl() {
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

  const updateCreditMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Credit.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credits'] })
  });

  const handleAuthorize = async (credit) => {
    await updateCreditMutation.mutateAsync({
      id: credit.id,
      data: { status: 'Autorizado' }
    });
  };

  // Créditos en proceso
  const creditsInProcess = credits.filter(c => c.status === 'En Proceso');

  const isLoading = loadingClients || loadingCredits;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mesa de Control</h1>
        <p className="text-slate-500">Créditos en proceso de autorización</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-600" />
            Créditos en Proceso ({creditsInProcess.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : creditsInProcess.length === 0 ? (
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
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {creditsInProcess.map(credit => {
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
                            className="text-emerald-700 hover:underline font-medium"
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
                          <div className="flex gap-2">
                            <Link to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button 
                              variant="default" 
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700"
                              onClick={() => handleAuthorize(credit)}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Autorizar
                            </Button>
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
    </div>
  );
}