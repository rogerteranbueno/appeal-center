import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  FileText, 
  Upload, 
  Download, 
  Trash2, 
  Eye,
  Plus,
  Loader2,
  File,
  Image,
  FileCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { formatDate } from '@/components/utils/creditUtils';

const DOC_TYPES = [
  'Identificación oficial',
  'Comprobante de ingresos',
  'Comprobante de domicilio',
  'Póliza de crédito',
  'Contrato',
  'Otro'
];

const typeIcons = {
  'Identificación oficial': FileCheck,
  'Comprobante de ingresos': FileText,
  'Comprobante de domicilio': FileText,
  'Póliza de crédito': File,
  'Contrato': FileText,
  'Otro': File
};

export default function DocumentsSection({ clientId, creditId }) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDoc, setDeleteDoc] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Identificación oficial',
    notes: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents', clientId, creditId],
    queryFn: async () => {
      const filter = { client_id: clientId };
      if (creditId) filter.credit_id = creditId;
      return base44.entities.Document.filter(filter, '-created_date');
    },
    enabled: !!clientId
  });

  const createDocMutation = useMutation({
    mutationFn: (data) => base44.entities.Document.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents', clientId, creditId] })
  });

  const deleteDocMutation = useMutation({
    mutationFn: (id) => base44.entities.Document.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documents', clientId, creditId] })
  });

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: selectedFile });
      
      await createDocMutation.mutateAsync({
        client_id: clientId,
        credit_id: creditId || null,
        name: formData.name || selectedFile.name,
        type: formData.type,
        file_url: file_url,
        notes: formData.notes
      });
      
      setDialogOpen(false);
      setSelectedFile(null);
      setFormData({ name: '', type: 'Identificación oficial', notes: '' });
    } catch (error) {
      console.error('Error uploading document:', error);
    }
    setUploading(false);
  };

  const handleDelete = async () => {
    await deleteDocMutation.mutateAsync(deleteDoc.id);
    setDeleteDoc(null);
  };

  const getFileIcon = (doc) => {
    const Icon = typeIcons[doc.type] || File;
    return <Icon className="h-5 w-5" />;
  };

  return (
    <Card className="border-0 shadow-sm dark:bg-slate-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          Documentos ({documents.length})
        </CardTitle>
        <Button 
          size="sm"
          onClick={() => setDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4 mr-1" />
          Subir
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : documents.length === 0 ? (
          <p className="text-slate-500 text-center py-6 text-sm">
            No hay documentos. Sube el primer documento.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map(doc => (
              <div 
                key={doc.id}
                className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white dark:bg-slate-600 rounded-lg">
                    {getFileIcon(doc)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{doc.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {doc.type}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {formatDate(doc.created_date)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </a>
                  <a href={doc.file_url} download>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </a>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setDeleteDoc(doc)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Upload Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Subir Documento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Archivo</Label>
              <Input
                type="file"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="mt-1"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
            </div>
            <div>
              <Label>Nombre del documento</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Ej: INE Frente"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Tipo de documento</Label>
              <Select 
                value={formData.type} 
                onValueChange={(v) => setFormData({...formData, type: v})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Notas (opcional)</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile || uploading}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Subiendo...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Subir
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteDoc} onOpenChange={() => setDeleteDoc(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar documento?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará permanentemente "{deleteDoc?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}