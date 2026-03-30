import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { usePermissions } from '@/components/permissions/usePermissions';
import { Cake, Phone, ArrowLeft, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const MONTHS = [
  { value: '0', label: 'Enero' },
  { value: '1', label: 'Febrero' },
  { value: '2', label: 'Marzo' },
  { value: '3', label: 'Abril' },
  { value: '4', label: 'Mayo' },
  { value: '5', label: 'Junio' },
  { value: '6', label: 'Julio' },
  { value: '7', label: 'Agosto' },
  { value: '8', label: 'Septiembre' },
  { value: '9', label: 'Octubre' },
  { value: '10', label: 'Noviembre' },
  { value: '11', label: 'Diciembre' },
];

export default function Birthdays() {
  const currentMonth = new Date().getMonth();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.toString());
  const { isAsesor, currentUser } = usePermissions();

  const { data: allClients = [], isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: credits = [] } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list(),
    enabled: isAsesor,
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list(),
    enabled: isAsesor,
  });

  // Si es Asesor, filtrar solo sus clientes
  const clients = useMemo(() => {
    if (!isAsesor || !currentUser) return allClients;
    const myAdvisor = advisors.find(a => a.email === currentUser.email || a.name === currentUser.full_name);
    if (!myAdvisor) return [];
    const myClientIds = new Set(credits.filter(c => c.advisor_id === myAdvisor.id).map(c => c.client_id));
    return allClients.filter(c => myClientIds.has(c.id));
  }, [allClients, isAsesor, currentUser, advisors, credits]);

  const filteredClients = clients.filter(client => {
    if (!client.birth_date) return false;
    const birthMonth = new Date(client.birth_date).getMonth();
    return birthMonth === parseInt(selectedMonth);
  }).sort((a, b) => {
    const dayA = new Date(a.birth_date).getDate();
    const dayB = new Date(b.birth_date).getDate();
    return dayA - dayB;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={createPageUrl('MesaControl')}>
          <button className="p-2 hover:bg-slate-100 rounded-lg">
            <ArrowLeft className="h-5 w-5" />
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cumpleaños</h1>
          <p className="text-slate-500">Clientes que cumplen años</p>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Cake className="h-5 w-5 text-pink-500" />
            Filtrar por mes
          </CardTitle>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map(month => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : filteredClients.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              No hay cumpleaños en {MONTHS[parseInt(selectedMonth)].label}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredClients.map(client => (
                <Link
                  key={client.id}
                  to={createPageUrl(`ClientDetail?id=${client.id}`)}
                  className="flex items-center justify-between p-4 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors"
                >
                  <div>
                    <p className="font-medium text-slate-900">{client.full_name}</p>
                    <p className="text-sm text-slate-500 flex items-center gap-2">
                      <Phone className="h-3 w-3" />
                      {client.phone}
                    </p>
                  </div>
                  <Badge className="bg-pink-100 text-pink-800 border-pink-200">
                    {new Date(client.birth_date).toLocaleDateString('es-MX', { 
                      day: 'numeric', 
                      month: 'long' 
                    })}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
          <p className="text-sm text-slate-500 mt-4">
            {filteredClients.length} cliente(s) cumplen en {MONTHS[parseInt(selectedMonth)].label}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}