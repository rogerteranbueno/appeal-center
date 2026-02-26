import React from 'react';
import { Pencil, Trash2, Phone, Mail, MapPin, Award } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/components/utils/creditUtils';

const classificationColors = {
  'Oro': 'bg-amber-400 text-amber-900',
  'Plata': 'bg-slate-300 text-slate-800',
  'Bronce': 'bg-amber-700 text-white'
};

export default function AdvisorsListView({ advisors, getAdvisorStats, onEdit, onDelete }) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Contacto</TableHead>
            <TableHead>Ubicación</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Clasificación</TableHead>
            <TableHead>Créditos</TableHead>
            <TableHead>Este Mes</TableHead>
            <TableHead>Total Colocado</TableHead>
            <TableHead>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {advisors.map((advisor) => {
            const stats = getAdvisorStats(advisor.id);
            return (
              <TableRow key={advisor.id}>
                <TableCell>
                  <div>
                    <p className="font-medium dark:text-white">{advisor.name}</p>
                    {advisor.is_coordinator && (
                      <Badge className="bg-purple-100 text-purple-800 mt-1" size="sm">
                        Coordinador
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1 text-sm">
                    {advisor.phone && (
                      <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <Phone className="h-3 w-3" />
                        {advisor.phone}
                      </div>
                    )}
                    {advisor.email && (
                      <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <Mail className="h-3 w-3" />
                        {advisor.email}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {advisor.location && (
                    <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                      <MapPin className="h-3 w-3" />
                      {advisor.location}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge 
                    className={advisor.active !== false 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-slate-100 text-slate-600'
                    }
                  >
                    {advisor.active !== false ? 'Activo' : 'Inactivo'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={classificationColors[stats.classification]}>
                    <Award className="h-3 w-3 mr-1" />
                    {stats.classification}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <span className="font-medium">{stats.authorizedCredits}</span>
                    <span className="text-slate-500"> / {stats.totalCredits}</span>
                  </div>
                </TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(stats.monthlyAmount)}
                </TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(stats.totalAmount)}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => onEdit(advisor)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => onDelete(advisor)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}