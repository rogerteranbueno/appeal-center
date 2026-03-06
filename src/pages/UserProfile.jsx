import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Camera, Save, User, Phone, MapPin, Briefcase, Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const ROLE_LABELS = {
  admin: 'Administrador',
  'Mesa de Control': 'Mesa de Control',
  'Asistente de Dirección': 'Asistente de Dirección',
  Asesor: 'Asesor',
  user: 'Usuario',
};

const ROLE_COLORS = {
  admin: 'bg-purple-100 text-purple-800',
  'Mesa de Control': 'bg-blue-100 text-blue-800',
  'Asistente de Dirección': 'bg-emerald-100 text-emerald-800',
  Asesor: 'bg-amber-100 text-amber-800',
  user: 'bg-slate-100 text-slate-700',
};

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ phone: '', location: '', position: '', bio: '', avatar_url: '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      setForm({
        phone: u.phone || '',
        location: u.location || '',
        position: u.position || '',
        bio: u.bio || '',
        avatar_url: u.avatar_url || '',
      });
    });
  }, []);

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(f => ({ ...f, avatar_url: file_url }));
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe(form);
    setUser(u => ({ ...u, ...form }));
    toast.success('Perfil actualizado');
    setSaving(false);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const initials = user.full_name
    ? user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : user.email?.slice(0, 2).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Mi Perfil</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Administra tu información personal</p>
      </div>

      {/* Avatar + nombre */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="h-24 w-24 rounded-full overflow-hidden bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                {form.avatar_url ? (
                  <img src={form.avatar_url} alt="avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">{initials}</span>
                )}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md transition-colors"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>

            {/* Info fija */}
            <div className="text-center sm:text-left flex-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.full_name || 'Sin nombre'}</h2>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-1">
                <Mail className="h-4 w-4 text-slate-400" />
                <span className="text-sm text-slate-500">{user.email}</span>
              </div>
              <Badge className={`mt-2 ${ROLE_COLORS[user.role] || ROLE_COLORS.user}`}>
                {ROLE_LABELS[user.role] || user.role || 'Usuario'}
              </Badge>
              <p className="text-xs text-slate-400 mt-2">El nombre y correo son gestionados por el sistema y no se pueden editar aquí.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Información editable */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-base dark:text-white flex items-center gap-2">
            <User className="h-4 w-4 text-emerald-600" />
            Información personal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="flex items-center gap-1.5 text-sm">
                <Phone className="h-3.5 w-3.5 text-slate-400" /> Teléfono
              </Label>
              <Input
                placeholder="+52 55 0000 0000"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label className="flex items-center gap-1.5 text-sm">
                <MapPin className="h-3.5 w-3.5 text-slate-400" /> Ubicación
              </Label>
              <Input
                placeholder="Ciudad, Estado"
                value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="flex items-center gap-1.5 text-sm">
              <Briefcase className="h-3.5 w-3.5 text-slate-400" /> Puesto / Cargo
            </Label>
            <Input
              placeholder="Ej. Asesor de Crédito"
              value={form.position}
              onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-sm">Bio / Descripción</Label>
            <Textarea
              placeholder="Cuéntanos un poco sobre ti..."
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              className="resize-none h-24"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Guardar cambios
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}