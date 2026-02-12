import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Search, Plus, User } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function AddTramiteDialog({ open, onOpenChange, clients = [], onSelectClient }) {
  const [search, setSearch] = useState('');
  const [filteredClients, setFilteredClients] = useState([]);

  useEffect(() => {
    if (search.length >= 2) {
      const query = search.toLowerCase();
      const results = clients.filter(c =>
        c.full_name?.toLowerCase().includes(query) ||
        c.phone?.includes(query)
      ).slice(0, 10);
      setFilteredClients(results);
    } else {
      setFilteredClients([]);
    }
  }, [search, clients]);

  const handleSelect = (client) => {
    onSelectClient(client);
    setSearch('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Añadir Trámite</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar cliente por nombre o teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          {search.length >= 2 && (
            <ScrollArea className="h-64">
              {filteredClients.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-4">
                  No se encontraron clientes
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredClients.map(client => (
                    <button
                      key={client.id}
                      onClick={() => handleSelect(client)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 transition-colors text-left"
                    >
                      <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{client.full_name}</p>
                        <p className="text-sm text-slate-500">{client.phone}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          )}

          {search.length < 2 && (
            <p className="text-slate-400 text-sm text-center py-8">
              Escribe al menos 2 caracteres para buscar
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}