import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Save, LayoutDashboard } from 'lucide-react';
import DashboardWidget from '@/components/dashboard/DashboardWidget';

const AVAILABLE_WIDGETS = [
  { type: 'sales_by_advisor', title: 'Ventas por Asesor', description: 'Gráfico de barras con ventas' },
  { type: 'conversion_rate', title: 'Tasa de Conversión', description: 'Métrica de conversión actual' },
  { type: 'outstanding_commissions', title: 'Comisiones Pendientes', description: 'Resumen de comisiones' },
  { type: 'sales_by_product', title: 'Ventas por Producto', description: 'Distribución de productos' },
  { type: 'monthly_target', title: 'Meta Mensual', description: 'Progreso hacia meta' },
  { type: 'recent_activities', title: 'Actividades Recientes', description: 'Últimas acciones en el sistema' },
];

export default function CustomDashboard() {
  const [user, setUser] = useState(null);
  const [widgets, setWidgets] = useState([]);
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [saveLayoutOpen, setSaveLayoutOpen] = useState(false);
  const [layoutName, setLayoutName] = useState('');
  const [selectedWidget, setSelectedWidget] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(setUser);
  }, []);

  // Fetch saved layouts
  const { data: layouts = [] } = useQuery({
    queryKey: ['dashboard-layouts', user?.email],
    queryFn: () => base44.entities.DashboardLayout.filter({ user_email: user.email }),
    enabled: !!user,
  });

  // Fetch data for widgets
  const { data: credits = [] } = useQuery({
    queryKey: ['credits'],
    queryFn: () => base44.entities.Credit.list('-created_date'),
  });

  const { data: advisors = [] } = useQuery({
    queryKey: ['advisors'],
    queryFn: () => base44.entities.Advisor.list(),
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => base44.entities.AuditLog.list('-created_date', 10),
  });

  const saveLayoutMutation = useMutation({
    mutationFn: (data) => base44.entities.DashboardLayout.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-layouts'] });
      setSaveLayoutOpen(false);
      setLayoutName('');
    },
  });

  // Calculate widget data
  const widgetData = useMemo(() => {
    const authorizedCredits = credits.filter(c => c.status === 'Autorizado');
    
    const salesByAdvisor = advisors.slice(0, 5).map(advisor => ({
      name: advisor.name,
      amount: authorizedCredits
        .filter(c => c.advisor_id === advisor.id)
        .reduce((sum, c) => sum + (c.amount || 0), 0),
    }));

    const salesByProduct = authorizedCredits.reduce((acc, c) => {
      const product = c.product_type || 'Sin tipo';
      acc[product] = (acc[product] || 0) + (c.amount || 0);
      return acc;
    }, {});

    const productData = Object.entries(salesByProduct).map(([name, value]) => ({ name, value }));

    const pendingCommissions = credits.filter(c => c.commission_status === 'Pendiente');
    const totalCommissions = pendingCommissions.reduce((sum, c) => sum + (c.amount || 0) * 0.05, 0);

    const conversionRate = credits.length > 0
      ? (authorizedCredits.length / credits.length * 100).toFixed(1)
      : 0;

    const monthlyTarget = {
      current: authorizedCredits.reduce((sum, c) => sum + (c.amount || 0), 0),
      target: 5000000,
    };

    const recentActivities = auditLogs.slice(0, 5).map(log => ({
      title: log.description || `${log.action} en ${log.entity_type}`,
      date: new Date(log.created_date).toLocaleDateString('es-MX'),
    }));

    return {
      sales_by_advisor: salesByAdvisor,
      conversion_rate: { rate: conversionRate },
      outstanding_commissions: { pending: pendingCommissions.length, total: totalCommissions },
      sales_by_product: productData,
      monthly_target: monthlyTarget,
      recent_activities: recentActivities,
    };
  }, [credits, advisors, auditLogs]);

  const addWidget = () => {
    if (!selectedWidget) return;

    const newWidget = {
      id: `widget-${Date.now()}`,
      type: selectedWidget,
      config: {
        title: AVAILABLE_WIDGETS.find(w => w.type === selectedWidget)?.title || 'Widget',
      },
    };

    setWidgets([...widgets, newWidget]);
    setAddWidgetOpen(false);
    setSelectedWidget(null);
  };

  const removeWidget = (widgetId) => {
    setWidgets(widgets.filter(w => w.id !== widgetId));
  };

  const saveLayout = () => {
    if (!layoutName || !user) return;

    saveLayoutMutation.mutate({
      user_email: user.email,
      layout_name: layoutName,
      widgets: widgets,
      is_default: layouts.length === 0,
    });
  };

  const loadLayout = (layout) => {
    setWidgets(layout.widgets || []);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dashboard Personalizado
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Configura tu vista personalizada de métricas y reportes
          </p>
        </div>
        <div className="flex gap-2">
          <Select onValueChange={(id) => {
            const layout = layouts.find(l => l.id === id);
            if (layout) loadLayout(layout);
          }}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Cargar layout" />
            </SelectTrigger>
            <SelectContent>
              {layouts.map(layout => (
                <SelectItem key={layout.id} value={layout.id}>
                  {layout.layout_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setAddWidgetOpen(true)} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Agregar Widget
          </Button>
          <Button onClick={() => setSaveLayoutOpen(true)} disabled={widgets.length === 0}>
            <Save className="h-4 w-4 mr-2" />
            Guardar Layout
          </Button>
        </div>
      </div>

      {/* Widgets Grid */}
      {widgets.length === 0 ? (
        <Card className="p-12 text-center">
          <LayoutDashboard className="h-12 w-12 mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-700 mb-2">
            Dashboard Vacío
          </h3>
          <p className="text-slate-500 mb-4">
            Agrega widgets para comenzar a personalizar tu dashboard
          </p>
          <Button onClick={() => setAddWidgetOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Agregar Primer Widget
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {widgets.map(widget => (
            <DashboardWidget
              key={widget.id}
              widget={widget}
              data={widgetData[widget.type]}
              onRemove={removeWidget}
            />
          ))}
        </div>
      )}

      {/* Add Widget Dialog */}
      <Dialog open={addWidgetOpen} onOpenChange={setAddWidgetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar Widget</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {AVAILABLE_WIDGETS.map(widget => (
                <button
                  key={widget.type}
                  onClick={() => setSelectedWidget(widget.type)}
                  className={`p-4 border rounded-lg text-left transition-all hover:border-emerald-500 ${
                    selectedWidget === widget.type
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-slate-200'
                  }`}
                >
                  <h4 className="font-medium text-slate-900">{widget.title}</h4>
                  <p className="text-sm text-slate-500">{widget.description}</p>
                </button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddWidgetOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={addWidget} disabled={!selectedWidget}>
              Agregar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save Layout Dialog */}
      <Dialog open={saveLayoutOpen} onOpenChange={setSaveLayoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guardar Layout</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="layout-name">Nombre del Layout</Label>
              <Input
                id="layout-name"
                value={layoutName}
                onChange={(e) => setLayoutName(e.target.value)}
                placeholder="Mi Dashboard Personalizado"
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveLayoutOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={saveLayout} disabled={!layoutName}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}