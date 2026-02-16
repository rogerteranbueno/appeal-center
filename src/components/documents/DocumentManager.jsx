import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Upload, 
  FileText, 
  Eye, 
  Download, 
  Trash2, 
  AlertCircle,
  Clock,
  CheckCircle,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDate } from '@/components/utils/creditUtils';
import { toast } from 'sonner';

const documentTypes = [
  'Identificación oficial',
  'Comprobante de ingresos',
  'Comprobante de domicilio',
  'Póliza de crédito',
  'Contrato',
  'Estado de cuenta',
  'CURP',
  'RFC',
  'Otro'
];

const statusColors = {
  'Vigente': 'bg-emerald-100 text-emerald-700',
  'Por vencer': 'bg-amber-100 text-amber-700',
  'Vencido': 'bg-red-100 text-red-700',
  'Archivado': 'bg-slate-100 text-slate-700'
};

export default function DocumentManager({ clientId, creditId }) {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [deleteDocument, setDeleteDocument] = useState(null);
  const [versionsDialog, setVersionsDialog] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    expiration_date: '',
    notes: '',
    file: null
  });
  const queryClient = useQueryClient();

  const { data: documents = [] } = useQuery({
    queryKey: ['documents', clientId, creditId],
    queryFn: async () => {
      let docs = await base44.entities.Document.filter(
        creditId ? { credit_id: creditId } : { client_id: clientId },
        '-created_date'
      );
      
      // Update status based on expiration
      const today = new Date();
      for (const doc of docs) {
        if (doc.expiration_date) {
          const expirationDate = new Date(doc.expiration_date);
          const daysUntilExpiration = Math.floor((expirationDate - today) / (1000 * 60 * 60 * 24));
          
          let newStatus = doc.status;
          if (expirationDate < today) {
            newStatus = 'Vencido';
          } else if (daysUntilExpiration <= 30) {
            newStatus = 'Por vencer';
          } else {
            newStatus = 'Vigente';
          }
          
          if (newStatus !== doc.status) {
            await base44.entities.Document.update(doc.id, { status: newStatus });
          }
        }
      }
      
      return docs;
    },
    enabled: !!(clientId || creditId)
  });

  const uploadMutation = useMutation({
    mutationFn: async (data) => {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: data.file });
      
      // Check if replacing existing document
      const existingDoc = documents.find(d => d.name === data.name && d.type === data.type);
      const version = existingDoc ? (existingDoc.version || 1) + 1 : 1;
      
      const docData = {
        client_id: clientId,
        credit_id: creditId || undefined,
        name: data.name,
        type: data.type,
        file_url: file_url,
        expiration_date: data.expiration_date || undefined,
        notes: data.notes || undefined,
        version: version,
        parent_document_id: existingDoc?.id || undefined,
        status: 'Vigente'
      };
      
      return await base44.entities.Document.create(docData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Documento cargado exitosamente');
      setUploadDialogOpen(false);
      setFormData({ name: '', type: '', expiration_date: '', notes: '', file: null });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Document.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success('Documento eliminado');
    }
  });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.file) {
      toast.error('Selecciona un archivo');
      return;
    }
    setUploading(true);
    await uploadMutation.mutateAsync(formData);
    setUploading(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, file, name: formData.name || file.name });
    }
  };

  const getDocumentVersions = (doc) => {
    return documents.filter(d => 
      (d.id === doc.id) || 
      (d.parent_document_id === doc.id) || 
      (doc.parent_document_id && d.parent_document_id === doc.parent_document_id) ||
      (doc.parent_document_id && d.id === doc.parent_document_id)
    ).sort((a, b) => (b.version || 1) - (a.version || 1));
  };

  // Group documents by type
  const documentsByType = documents.reduce((acc, doc) => {
    if (!acc[doc.type]) acc[doc.type] = [];
    acc[doc.type].push(doc);
    return acc;
  }, {});

  const expiringDocs = documents.filter(d => d.status === 'Por vencer' || d.status === 'Vencido');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold dark:text-white">Documentos</h3>
          {expiringDocs.length > 0 && (
            <p className="text-sm text-amber-600 flex items-center gap-1 mt-1">
              <AlertCircle className="h-4 w-4" />
              {expiringDocs.length} documento(s) requieren atención
            </p>
          )}
        </div>
        <Button
          onClick={() => setUploadDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700"
          size="sm"
        >
          <Upload className="h-4 w-4 mr-2" />
          Subir documento
        </Button>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">
            Todos ({documents.length})
          </TabsTrigger>
          <TabsTrigger value="expiring">
            Por vencer ({expiringDocs.length})
          </TabsTrigger>
          {Object.keys(documentsByType).map(type => (
            <TabsTrigger key={type} value={type}>
              {type} ({documentsByType[type].length})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="space-y-2">
          {documents.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No hay documentos</p>
          ) : (
            documents.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onPreview={() => setPreviewDocument(doc)}
                onDelete={() => setDeleteDocument(doc)}
                onViewVersions={() => setVersionsDialog(doc)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="expiring" className="space-y-2">
          {expiringDocs.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No hay documentos por vencer</p>
          ) : (
            expiringDocs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onPreview={() => setPreviewDocument(doc)}
                onDelete={() => setDeleteDocument(doc)}
                onViewVersions={() => setVersionsDialog(doc)}
              />
            ))
          )}
        </TabsContent>

        {Object.entries(documentsByType).map(([type, docs]) => (
          <TabsContent key={type} value={type} className="space-y-2">
            {docs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                onPreview={() => setPreviewDocument(doc)}
                onDelete={() => setDeleteDocument(doc)}
                onViewVersions={() => setVersionsDialog(doc)}
              />
            ))}
          </TabsContent>
        ))}
      </Tabs>

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Subir documento</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <Label htmlFor="file">Archivo *</Label>
              <Input
                id="file"
                type="file"
                onChange={handleFileChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="name">Nombre *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="type">Tipo *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  {documentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="expiration">Fecha de vencimiento</Label>
              <Input
                id="expiration"
                type="date"
                value={formData.expiration_date}
                onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setUploadDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? 'Subiendo...' : 'Subir'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      {previewDocument && (
        <Dialog open={!!previewDocument} onOpenChange={() => setPreviewDocument(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{previewDocument.name}</DialogTitle>
            </DialogHeader>
            <div className="flex items-center justify-center min-h-[400px]">
              {previewDocument.file_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                <img src={previewDocument.file_url} alt={previewDocument.name} className="max-w-full max-h-[70vh]" />
              ) : previewDocument.file_url.match(/\.pdf$/i) ? (
                <iframe src={previewDocument.file_url} className="w-full h-[70vh]" />
              ) : (
                <div className="text-center">
                  <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Vista previa no disponible</p>
                  <Button
                    className="mt-4"
                    onClick={() => window.open(previewDocument.file_url, '_blank')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Descargar
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Versions Dialog */}
      {versionsDialog && (
        <Dialog open={!!versionsDialog} onOpenChange={() => setVersionsDialog(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Historial de versiones
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              {getDocumentVersions(versionsDialog).map((ver) => (
                <div key={ver.id} className="p-3 border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium">Versión {ver.version || 1}</p>
                    <p className="text-xs text-slate-500">{formatDate(ver.created_date)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => window.open(ver.file_url, '_blank')}>
                      <Download className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setPreviewDocument(ver)}>
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteDocument} onOpenChange={() => setDeleteDocument(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar documento?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará permanentemente "{deleteDocument?.name}"
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                deleteMutation.mutate(deleteDocument.id);
                setDeleteDocument(null);
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DocumentCard({ doc, onPreview, onDelete, onViewVersions }) {
  const hasVersions = (doc.version || 1) > 1 || doc.parent_document_id;
  
  return (
    <div className="p-4 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 dark:border-slate-700">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <FileText className="h-8 w-8 text-slate-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium truncate dark:text-white">{doc.name}</h4>
              {hasVersions && (
                <Badge variant="outline" className="text-xs">
                  v{doc.version || 1}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2 text-xs mb-2">
              <Badge variant="outline">{doc.type}</Badge>
              <Badge className={statusColors[doc.status]}>{doc.status}</Badge>
            </div>
            {doc.expiration_date && (
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Vence: {formatDate(doc.expiration_date)}
              </p>
            )}
            {doc.notes && (
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{doc.notes}</p>
            )}
          </div>
        </div>
        
        <div className="flex gap-1 flex-shrink-0">
          {hasVersions && (
            <Button size="sm" variant="ghost" onClick={onViewVersions}>
              <History className="h-4 w-4" />
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onPreview}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => window.open(doc.file_url, '_blank')}>
            <Download className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={onDelete}>
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      </div>
    </div>
  );
}