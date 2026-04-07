import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  ArrowUpDown, 
  MoreHorizontal, 
  Eye, 
  Pencil, 
  Trash2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { formatCurrency, calculateOpportunityStatus, formatDate } from '@/components/utils/creditUtils';
import { LeadScoreDisplay } from '@/components/leads/LeadScoreCalculator';

export default function ClientsTable({ clients, credits, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('full_name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [classificationFilter, setClassificationFilter] = useState('all');

  // Get the latest credit status and opportunity for each client
  const clientsWithCreditInfo = useMemo(() => {
    return clients.map(client => {
      const clientCredits = credits.filter(c => c.client_id === client.id);
      const latestCredit = clientCredits.sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      )[0];
      
      let opportunity = null;
      if (latestCredit && latestCredit.status === 'Autorizado') {
        opportunity = calculateOpportunityStatus(latestCredit);
      }

      return {
        ...client,
        latestCreditStatus: latestCredit?.status || null,
        opportunity
      };
    });
  }, [clients, credits]);

  // Filter and sort
  const filteredClients = useMemo(() => {
    let result = [...clientsWithCreditInfo];

    // Search filter
    if (search) {
      const query = search.toLowerCase();
      result = result.filter(c => 
        c.full_name?.toLowerCase().includes(query) ||
        c.phone?.includes(query) ||
        c.rfc?.toLowerCase().includes(query) ||
        c.bank?.toLowerCase().includes(query)
      );
    }

    // Classification filter
    if (classificationFilter !== 'all') {
      result = result.filter(c => c.classification === classificationFilter);
    }

    // Sort
    result.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';
      
      if (sortField === 'income') {
        aVal = a.income || 0;
        bVal = b.income || 0;
      }

      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

    return result;
  }, [clientsWithCreditInfo, search, classificationFilter, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-30" />;
    return sortDirection === 'asc' 
      ? <ChevronUp className="h-4 w-4 ml-1" />
      : <ChevronDown className="h-4 w-4 ml-1" />;
  };

  const classificationColors = {
    Nuevo: 'bg-blue-100 text-blue-800',
    VIP: 'bg-amber-100 text-amber-800',
    Regular: 'bg-slate-100 text-slate-700',
    Blacklist: 'bg-red-100 text-red-800'
  };

  const statusColors = {
    'En espera de saldos': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    'En Proceso': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    'Autorizado': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    'Cancelado': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Buscar por nombre, teléfono, RFC..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={classificationFilter} onValueChange={setClassificationFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Clasificación" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las clasificaciones</SelectItem>
            <SelectItem value="Nuevo">Nuevo</SelectItem>
            <SelectItem value="VIP">VIP</SelectItem>
            <SelectItem value="Regular">Regular</SelectItem>
            <SelectItem value="Blacklist">Blacklist</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-800">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-700 sticky top-0">
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-slate-100 whitespace-nowrap"
                  onClick={() => handleSort('full_name')}
                >
                  <div className="flex items-center">
                    Nombre
                    <SortIcon field="full_name" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('phone')}
                >
                  <div className="flex items-center">
                    Teléfono
                    <SortIcon field="phone" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-slate-100"
                  onClick={() => handleSort('bank')}
                >
                  <div className="flex items-center">
                    Banco
                    <SortIcon field="bank" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-slate-100 text-right"
                  onClick={() => handleSort('income')}
                >
                  <div className="flex items-center justify-end">
                    Ingreso
                    <SortIcon field="income" />
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-slate-100 whitespace-nowrap"
                  onClick={() => handleSort('created_date')}
                >
                  <div className="flex items-center">
                    Fecha registro
                    <SortIcon field="created_date" />
                  </div>
                </TableHead>
                <TableHead>Clasificación</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Último crédito</TableHead>
                <TableHead>Oportunidad</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                    No se encontraron clientes
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients.map((client) => (
                  <TableRow key={client.id} className="hover:bg-slate-50 dark:hover:bg-slate-700">
                    <TableCell className="font-medium">
                      <Link 
                        to={createPageUrl(`ClientDetail?id=${client.id}`)}
                        className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 hover:underline"
                      >
                        {client.full_name}
                      </Link>
                    </TableCell>
                    <TableCell className="dark:text-slate-300">{client.phone || '-'}</TableCell>
                    <TableCell className="dark:text-slate-300">{client.bank || '-'}</TableCell>
                    <TableCell className="text-right dark:text-slate-300">{formatCurrency(client.income)}</TableCell>
                    <TableCell className="text-sm text-slate-500 whitespace-nowrap">{formatDate(client.created_date)}</TableCell>
                    <TableCell>
                      <Badge className={classificationColors[client.classification] || 'bg-slate-100'}>
                        {client.classification || 'Regular'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {client.lead_score > 0 && (
                        <div className="flex items-center gap-2">
                          <LeadScoreDisplay 
                            score={client.lead_score} 
                            temperature={client.lead_temperature || 'Frío'} 
                            size="sm" 
                          />
                          <span className="text-xs text-slate-500">{client.lead_score}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {client.latestCreditStatus ? (
                        <Badge className={statusColors[client.latestCreditStatus]}>
                          {client.latestCreditStatus}
                        </Badge>
                      ) : (
                        <span className="text-slate-400 text-sm">Sin créditos</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {client.opportunity ? (
                        <Badge className={client.opportunity.color}>
                          {client.opportunity.status}
                        </Badge>
                      ) : (
                        <span className="text-slate-400 text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={createPageUrl(`ClientDetail?id=${client.id}`)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver detalle
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(client)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => onDelete(client)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <p className="text-sm text-slate-500">
        Mostrando {filteredClients.length} de {clients.length} clientes
      </p>
    </div>
  );
}