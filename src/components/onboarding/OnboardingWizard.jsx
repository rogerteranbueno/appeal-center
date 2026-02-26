import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  CheckCircle2,
  Circle,
  Upload,
  User,
  DollarSign,
  FileText,
  ClipboardCheck,
  Check
} from 'lucide-react';
import { toast } from 'sonner';

const STEPS = [
  { id: 1, title: 'Información Personal', icon: User, key: 'personal_info' },
  { id: 2, title: 'Información Financiera', icon: DollarSign, key: 'financial_info' },
  { id: 3, title: 'Documentos', icon: FileText, key: 'documents' },
  { id: 4, title: 'Evaluación Inicial', icon: ClipboardCheck, key: 'initial_assessment' },
  { id: 5, title: 'Revisión Final', icon: Check, key: 'final_review' },
];

export default function OnboardingWizard({ onboarding, client, onUpdate }) {
  const [currentStep, setCurrentStep] = useState(onboarding?.current_step || 1);
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ClientOnboarding.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      if (onUpdate) onUpdate();
    },
  });

  const updateClientMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });

  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  const handleFileUpload = async (e, docType) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      const updatedDocs = [...(onboarding.documents_required || [])];
      const docIndex = updatedDocs.findIndex(d => d.type === docType);
      
      if (docIndex >= 0) {
        updatedDocs[docIndex] = {
          ...updatedDocs[docIndex],
          uploaded: true,
          file_url,
        };
      } else {
        updatedDocs.push({
          name: file.name,
          type: docType,
          uploaded: true,
          file_url,
        });
      }

      await updateMutation.mutateAsync({
        id: onboarding.id,
        data: { documents_required: updatedDocs },
      });

      toast.success('Documento subido exitosamente');
    } catch (error) {
      toast.error('Error al subir documento');
    } finally {
      setUploading(false);
    }
  };

  const completeStep = async () => {
    const stepKey = STEPS[currentStep - 1].key;
    const stepsCompleted = {
      ...(onboarding.steps_completed || {}),
      [stepKey]: true,
    };

    // Save client data if in step 1 or 2
    if (currentStep === 1 || currentStep === 2) {
      await updateClientMutation.mutateAsync({
        id: client.id,
        data: formData,
      });
    }

    await updateMutation.mutateAsync({
      id: onboarding.id,
      data: {
        current_step: currentStep < STEPS.length ? currentStep + 1 : currentStep,
        steps_completed: stepsCompleted,
        status: currentStep === STEPS.length ? 'Completado' : 'En Progreso',
        completed_date: currentStep === STEPS.length ? new Date().toISOString() : null,
      },
    });

    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }

    setFormData({});
    toast.success('Paso completado');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nombre Completo</Label>
                <Input
                  value={formData.full_name || client?.full_name || ''}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />
              </div>
              <div>
                <Label>Teléfono</Label>
                <Input
                  value={formData.phone || client?.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label>Fecha de Nacimiento</Label>
                <Input
                  type="date"
                  value={formData.birth_date || client?.birth_date || ''}
                  onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                />
              </div>
              <div>
                <Label>RFC</Label>
                <Input
                  value={formData.rfc || client?.rfc || ''}
                  onChange={(e) => setFormData({ ...formData, rfc: e.target.value })}
                />
              </div>
              <div>
                <Label>CURP</Label>
                <Input
                  value={formData.curp || client?.curp || ''}
                  onChange={(e) => setFormData({ ...formData, curp: e.target.value })}
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Banco</Label>
                <Input
                  value={formData.bank || client?.bank || ''}
                  onChange={(e) => setFormData({ ...formData, bank: e.target.value })}
                />
              </div>
              <div>
                <Label>Convenio</Label>
                <Input
                  value={formData.convenio || client?.convenio || ''}
                  onChange={(e) => setFormData({ ...formData, convenio: e.target.value })}
                />
              </div>
              <div>
                <Label>Ingreso Mensual</Label>
                <Input
                  type="number"
                  value={formData.income || client?.income || ''}
                  onChange={(e) => setFormData({ ...formData, income: parseFloat(e.target.value) })}
                />
              </div>
              <div>
                <Label>Frecuencia de Ingreso</Label>
                <Select
                  value={formData.income_frequency || client?.income_frequency || ''}
                  onValueChange={(v) => setFormData({ ...formData, income_frequency: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Quincenal">Quincenal</SelectItem>
                    <SelectItem value="Mensual">Mensual</SelectItem>
                    <SelectItem value="Catorcenal">Catorcenal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 3:
        const requiredDocs = [
          { type: 'Identificación oficial', label: 'Identificación Oficial' },
          { type: 'Comprobante de ingresos', label: 'Comprobante de Ingresos' },
          { type: 'Comprobante de domicilio', label: 'Comprobante de Domicilio' },
          { type: 'CURP', label: 'CURP' },
        ];

        return (
          <div className="space-y-4">
            {requiredDocs.map(doc => {
              const uploadedDoc = onboarding.documents_required?.find(d => d.type === doc.type);
              return (
                <div key={doc.type} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {uploadedDoc?.uploaded ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300" />
                    )}
                    <span className="font-medium">{doc.label}</span>
                  </div>
                  <div className="flex gap-2">
                    {uploadedDoc?.file_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(uploadedDoc.file_url, '_blank')}
                      >
                        Ver
                      </Button>
                    )}
                    <label>
                      <Button variant="outline" size="sm" asChild disabled={uploading}>
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          {uploadedDoc?.uploaded ? 'Reemplazar' : 'Subir'}
                        </span>
                      </Button>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, doc.type)}
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <div>
              <Label>Puntuación de Evaluación (0-100)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.assessment_score || onboarding.assessment_score || ''}
                onChange={(e) => setFormData({ ...formData, assessment_score: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label>Notas de Evaluación</Label>
              <Textarea
                value={formData.notes || onboarding.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={5}
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <div className="text-center py-8">
              <CheckCircle2 className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">¡Onboarding Completo!</h3>
              <p className="text-slate-600">
                El cliente ha completado exitosamente el proceso de incorporación.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-slate-50 rounded">
                <p className="text-slate-500">Cliente</p>
                <p className="font-medium">{client?.full_name}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded">
                <p className="text-slate-500">Puntuación</p>
                <p className="font-medium">{onboarding.assessment_score || 'N/A'}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded">
                <p className="text-slate-500">Documentos</p>
                <p className="font-medium">
                  {onboarding.documents_required?.filter(d => d.uploaded).length || 0} subidos
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded">
                <p className="text-slate-500">Fecha Inicio</p>
                <p className="font-medium">
                  {new Date(onboarding.started_date).toLocaleDateString('es-MX')}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div>
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium">Progreso del Onboarding</span>
          <span className="text-sm text-slate-500">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Steps */}
      <div className="flex items-center justify-between">
        {STEPS.map((step, idx) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center gap-2">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                  currentStep > step.id || onboarding.steps_completed?.[step.key]
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : currentStep === step.id
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-slate-300 text-slate-400'
                }`}
              >
                {onboarding.steps_completed?.[step.key] ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <step.icon className="h-6 w-6" />
                )}
              </div>
              <span className="text-xs text-center max-w-[80px]">{step.title}</span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 ${
                  currentStep > step.id ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[currentStep - 1].title}</CardTitle>
          <CardDescription>
            Paso {currentStep} de {STEPS.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          disabled={currentStep === 1}
        >
          Anterior
        </Button>
        <Button
          onClick={completeStep}
          disabled={uploading}
        >
          {currentStep === STEPS.length ? 'Finalizar' : 'Siguiente'}
        </Button>
      </div>
    </div>
  );
}