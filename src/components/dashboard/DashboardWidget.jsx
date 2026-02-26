import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Settings } from 'lucide-react';
import { formatCurrency } from '@/components/utils/creditUtils';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];

export default function DashboardWidget({ widget, onRemove, onConfigure, data }) {
  const renderContent = () => {
    switch (widget.type) {
      case 'sales_by_advisor':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={10} />
              <YAxis fontSize={10} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="amount" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'conversion_rate':
        return (
          <div className="flex items-center justify-center h-48">
            <div className="text-center">
              <div className="text-5xl font-bold text-emerald-600">
                {data?.rate || 0}%
              </div>
              <p className="text-sm text-slate-500 mt-2">Tasa de Conversión</p>
            </div>
          </div>
        );

      case 'outstanding_commissions':
        return (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Pendientes</span>
              <span className="text-lg font-bold text-amber-600">
                {data?.pending || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Monto Total</span>
              <span className="text-lg font-bold">
                {formatCurrency(data?.total || 0)}
              </span>
            </div>
          </div>
        );

      case 'sales_by_product':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'monthly_target':
        const progress = ((data?.current || 0) / (data?.target || 1)) * 100;
        return (
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Avance</span>
              <span className="font-semibold">{progress.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-3">
              <div
                className="bg-emerald-600 h-3 rounded-full transition-all"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>{formatCurrency(data?.current || 0)}</span>
              <span>{formatCurrency(data?.target || 0)}</span>
            </div>
          </div>
        );

      case 'recent_activities':
        return (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {data?.map((activity, idx) => (
              <div key={idx} className="text-xs border-l-2 border-emerald-500 pl-2 py-1">
                <p className="font-medium text-slate-700">{activity.title}</p>
                <p className="text-slate-500">{activity.date}</p>
              </div>
            ))}
          </div>
        );

      default:
        return <p className="text-sm text-slate-500">Widget no configurado</p>;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {widget.config?.title || 'Widget'}
        </CardTitle>
        <div className="flex gap-1">
          {onConfigure && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onConfigure(widget)}
            >
              <Settings className="h-3 w-3" />
            </Button>
          )}
          {onRemove && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onRemove(widget.id)}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {renderContent()}
      </CardContent>
    </Card>
  );
}