import React from 'react';
import { Calendar, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/components/utils/creditUtils';

const priorityColors = {
  'Baja': 'bg-slate-100 text-slate-700',
  'Media': 'bg-blue-100 text-blue-700',
  'Alta': 'bg-amber-100 text-amber-700',
  'Urgente': 'bg-red-100 text-red-700'
};

const statusColors = {
  'Por hacer': 'bg-slate-100 text-slate-700',
  'En progreso': 'bg-blue-100 text-blue-700',
  'En revisión': 'bg-amber-100 text-amber-700',
  'Completada': 'bg-emerald-100 text-emerald-700',
  'Cancelada': 'bg-red-100 text-red-700'
};

export default function TaskListView({ tasks, onTaskClick, onStatusChange }) {
  const isOverdue = (task) => {
    if (task.status === 'Completada' || task.status === 'Cancelada') return false;
    return new Date(task.due_date) < new Date();
  };

  const handleComplete = (task, e) => {
    e.stopPropagation();
    const newStatus = task.status === 'Completada' ? 'Por hacer' : 'Completada';
    onStatusChange(task.id, newStatus);
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead>Tarea</TableHead>
            <TableHead>Asignado a</TableHead>
            <TableHead>Fecha límite</TableHead>
            <TableHead>Prioridad</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Tags</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-slate-500 py-8">
                No hay tareas
              </TableCell>
            </TableRow>
          ) : (
            tasks.map((task) => (
              <TableRow
                key={task.id}
                className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${
                  isOverdue(task) ? 'bg-red-50 dark:bg-red-950/20' : ''
                } ${task.status === 'Completada' ? 'opacity-60' : ''}`}
                onClick={() => onTaskClick(task)}
              >
                <TableCell>
                  <Checkbox
                    checked={task.status === 'Completada'}
                    onClick={(e) => handleComplete(task, e)}
                  />
                </TableCell>
                <TableCell>
                  <div>
                    <p className={`font-medium ${task.status === 'Completada' ? 'line-through' : ''}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm">
                    <User className="h-3 w-3 text-slate-400" />
                    {task.assigned_to}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {isOverdue(task) && <AlertCircle className="h-4 w-4 text-red-500" />}
                    <span className={`text-sm ${isOverdue(task) ? 'text-red-600 font-medium' : ''}`}>
                      {formatDate(task.due_date)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={priorityColors[task.priority]}>
                    {task.priority}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[task.status]}>
                    {task.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {task.tags?.slice(0, 2).map((tag, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}