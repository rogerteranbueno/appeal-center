import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { 
  Users, 
  CreditCard, 
  AlertCircle, 
  Cake,
  Search,
  ArrowRight,
  TrendingUp,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { calculateOpportunityStatus, formatCurrency, getBirthdaysThisMonth } from '@/components/utils/creditUtils';

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('-created_date')
  });

  const { data: credits = [], isLoading: loadingCredits } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date')
  });

  // Calculate stats
  const activeCredits = credits.filter(c => c.status === 'Autorizado');
  const prontoLiquidar = activeCredits.filter(c => {
    const opp = calculateOpportunityStatus(c);
    return opp?.status === 'Pronto a liquidar';
  });
  const birthdaysThisMonth = getBirthdaysThisMonth(clients);

  // Search functionality
  useEffect(() => {
    if (searchQuery.length >= 2) {
      const query = searchQuery.toLowerCase();
      const results = clients.filter(c => 
        c.full_name?.toLowerCase().includes(query) ||
        c.phone?.includes(query) ||
        c.rfc?.toLowerCase().includes(query) ||
        c.curp?.toLowerCase().includes(query)
      ).slice(0, 5);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, clients]);

  const StatCard = ({ title, value, icon: Icon, color, link, subtitle }) => (
    <Link to={link}>
      <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">{title}</p>
              {value !== undefined ? (
                <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
              ) : (
                <Skeleton className="h-9 w-16 mt-1" />
              )}
              {subtitle && (
                <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
              )}
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Resumen operativo del día</p>
      </div>

      {/* Global Search */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              placeholder="Buscar cliente por nombre, teléfono, RFC o CURP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base border-slate-200"
            />
          </div>
          
          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mt-3 border-t pt-3">
              <p className="text-xs text-slate-500 mb-2">Resultados de búsqueda</p>
              <div className="space-y-2">
                {searchResults.map(client => (
                  <Link
                    key={client.id}
                    to={createPageUrl(`ClientDetail?id=${client.id}`)}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{client.full_name}</p>
                      <p className="text-sm text-slate-500">{client.phone}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Clientes"
          value={loadingClients ? undefined : clients.length}
          icon={Users}
          color="bg-emerald-600"
          link={createPageUrl('Clients')}
          subtitle="Registrados en el sistema"
        />
        <StatCard
          title="Créditos Activos"
          value={loadingCredits ? undefined : activeCredits.length}
          icon={CreditCard}
          color="bg-blue-600"
          link={createPageUrl('Clients')}
          subtitle="Estado: Autorizado"
        />
        <StatCard
          title="+24 Meses Pagando"
          value={loadingCredits ? undefined : activeCredits.filter(c => {
            const opp = calculateOpportunityStatus(c);
            return opp?.status === '+24 meses pagando';
          }).length}
          icon={TrendingUp}
          color="bg-amber-500"
          link={createPageUrl('Opportunities')}
          subtitle="Oportunidades de renovación"
        />
        <StatCard
          title="Cumpleaños del Mes"
          value={loadingClients ? undefined : birthdaysThisMonth.length}
          icon={Cake}
          color="bg-pink-500"
          link={createPageUrl('Birthdays')}
          subtitle="Este mes"
        />
      </div>

      {/* Quick Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* +24 Meses Pagando List */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-amber-500" />
              +24 Meses Pagando
            </CardTitle>
            <Link to={createPageUrl('Opportunities')}>
              <Button variant="ghost" size="sm" className="text-emerald-700">
                Ver todos <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loadingCredits ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (() => {
              const credits24 = activeCredits.filter(c => {
                const opp = calculateOpportunityStatus(c);
                return opp?.status === '+24 meses pagando';
              });
              return credits24.length === 0 ? (
                <p className="text-slate-500 text-sm py-4 text-center">No hay clientes con +24 meses pagando</p>
              ) : (
                <div className="space-y-3">
                  {credits24.slice(0, 5).map(credit => {
                    const client = clients.find(c => c.id === credit.client_id);
                    return (
                      <Link
                        key={credit.id}
                        to={createPageUrl(`ClientDetail?id=${credit.client_id}`)}
                        className="flex items-center justify-between p-3 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{client?.full_name || 'Cliente'}</p>
                          <p className="text-sm text-slate-500">{credit.product_type || 'Crédito'} • {formatCurrency(credit.amount)}</p>
                        </div>
                        <Badge className="bg-amber-100 text-amber-800">
                          +24 meses
                        </Badge>
                      </Link>
                    );
                  })}
                </div>
              );
            })()}
          </CardContent>
        </Card>

        {/* Birthdays */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Cake className="h-5 w-5 text-pink-500" />
              Cumpleaños del Mes
            </CardTitle>
            <Link to={createPageUrl('Birthdays')}>
              <Button variant="ghost" size="sm" className="text-emerald-700">
                Ver todos <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loadingClients ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : birthdaysThisMonth.length === 0 ? (
              <p className="text-slate-500 text-sm py-4 text-center">No hay cumpleaños este mes</p>
            ) : (
              <div className="space-y-3">
                {birthdaysThisMonth.slice(0, 5).map(client => (
                  <Link
                    key={client.id}
                    to={createPageUrl(`ClientDetail?id=${client.id}`)}
                    className="flex items-center justify-between p-3 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{client.full_name}</p>
                      <p className="text-sm text-slate-500">{client.phone}</p>
                    </div>
                    <Badge className="bg-pink-100 text-pink-800">
                      {new Date(client.birth_date).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}