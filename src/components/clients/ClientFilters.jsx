import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X } from 'lucide-react';

export default function ClientFilters({ 
  filters, 
  onFiltersChange, 
  advisors = [],
  onClearFilters 
}) {
  const updateFilter = (key, value) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters).some(v => v && v !== 'all');

  return (
    <div className="bg-white border rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div>
          <Label className="text-xs text-slate-500">Buscar (Folio, ID, Cliente)</Label>
          <Input
            placeholder="Folio, ID, nombre cliente..."
            value={filters.search || ''}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Name */}
        <div>
          <Label className="text-xs text-slate-500">Nombre Cliente</Label>
          <Input
            placeholder="Nombres del cliente..."
            value={filters.name || ''}
            onChange={(e) => updateFilter('name', e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Advisor */}
        <div>
          <Label className="text-xs text-slate-500">Asesor</Label>
          <Select
            value={filters.advisor || 'all'}
            onValueChange={(value) => updateFilter('advisor', value)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Seleccionar asesor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {advisors.map(advisor => (
                <SelectItem key={advisor.id} value={advisor.id}>
                  {advisor.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Financiera */}
        <div>
          <Label className="text-xs text-slate-500">Financiera</Label>
          <Input
            placeholder="Financiera..."
            value={filters.financiera || ''}
            onChange={(e) => updateFilter('financiera', e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Convenio */}
        <div>
          <Label className="text-xs text-slate-500">Convenio</Label>
          <Input
            placeholder="Convenio..."
            value={filters.convenio || ''}
            onChange={(e) => updateFilter('convenio', e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Product */}
        <div>
          <Label className="text-xs text-slate-500">Producto</Label>
          <Select
            value={filters.product || 'all'}
            onValueChange={(value) => updateFilter('product', value)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Producto" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="Nuevo">Nuevo</SelectItem>
              <SelectItem value="Compra">Compra</SelectItem>
              <SelectItem value="Renovación">Renovación</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div>
          <Label className="text-xs text-slate-500">Estado</Label>
          <Select
            value={filters.status || 'all'}
            onValueChange={(value) => updateFilter('status', value)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="En Proceso">En Proceso</SelectItem>
              <SelectItem value="Autorizado">Autorizado</SelectItem>
              <SelectItem value="Cancelado">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Classification */}
        <div>
          <Label className="text-xs text-slate-500">Clasificación</Label>
          <Select
            value={filters.classification || 'all'}
            onValueChange={(value) => updateFilter('classification', value)}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Clasificación" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="VIP">VIP</SelectItem>
              <SelectItem value="Regular">Regular</SelectItem>
              <SelectItem value="Blacklist">Blacklist</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Date Range - Start */}
        <div>
          <Label className="text-xs text-slate-500">Fecha Desde</Label>
          <Input
            type="date"
            value={filters.dateFrom || ''}
            onChange={(e) => updateFilter('dateFrom', e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Date Range - End */}
        <div>
          <Label className="text-xs text-slate-500">Fecha Hasta</Label>
          <Input
            type="date"
            value={filters.dateTo || ''}
            onChange={(e) => updateFilter('dateTo', e.target.value)}
            className="mt-1"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-start">
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            <X className="h-4 w-4 mr-1" />
            Limpiar Filtros
          </Button>
        </div>
      )}
    </div>
  );
}