import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { X, Filter } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function ClientFilters({ filters, setFilters, credits }) {
  // Extract unique values from credits
  const financieras = [...new Set(credits.map(c => c.financiera).filter(Boolean))];
  const convenios = [...new Set(credits.map(c => c.convenio).filter(Boolean))];

  const handleReset = () => {
    setFilters({
      search: '',
      classification: 'all',
      financiera: 'all',
      convenio: 'all',
      dateFrom: '',
      dateTo: ''
    });
  };

  const hasActiveFilters = filters.classification !== 'all' || 
                           filters.financiera !== 'all' || 
                           filters.convenio !== 'all' ||
                           filters.dateFrom || 
                           filters.dateTo ||
                           filters.search;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Buscar por nombre, teléfono, RFC..."
          value={filters.search}
          onChange={(e) => setFilters({...filters, search: e.target.value})}
          className="flex-1"
        />
        
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset} className="whitespace-nowrap">
            <X className="h-4 w-4 mr-1" />
            Limpiar filtros
          </Button>
        )}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="relative">
              <Filter className="h-4 w-4 mr-2" />
              Filtros avanzados
              {hasActiveFilters && (
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-emerald-600 rounded-full" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Filtros</h4>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    <X className="h-4 w-4 mr-1" />
                    Limpiar
                  </Button>
                )}
              </div>

              <div>
                <Label>Clasificación</Label>
                <Select value={filters.classification} onValueChange={(v) => setFilters({...filters, classification: v})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="Nuevo">Nuevo</SelectItem>
                    <SelectItem value="VIP">VIP</SelectItem>
                    <SelectItem value="Regular">Regular</SelectItem>
                    <SelectItem value="Blacklist">Blacklist</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Financiera</Label>
                <Select value={filters.financiera} onValueChange={(v) => setFilters({...filters, financiera: v})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {financieras.map(f => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Convenio</Label>
                <Select value={filters.convenio} onValueChange={(v) => setFilters({...filters, convenio: v})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {convenios.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Fecha de registro desde</Label>
                <Input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Fecha de registro hasta</Label>
                <Input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                  className="mt-1"
                />
              </div>

              {(filters.dateFrom || filters.dateTo) && (
                <div className="pt-1 text-xs text-emerald-700 bg-emerald-50 rounded p-2">
                  ✅ El filtro de fecha se aplica automáticamente al seleccionarla.
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}