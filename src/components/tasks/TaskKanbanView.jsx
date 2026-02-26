import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Clock, User, AlertCircle, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { formatDate } from '@/components/utils/creditUtils';

const statusColumns = [
  { id: 'Por hacer', title: 'Por hacer', color: 'bg-slate-100' },
  { id: 'En progreso', title: 'En progreso', color: 'bg-blue-100' },
  { id: 'En revisión', title: 'En revisión', color: 'bg-amber-100' },
  { id: 'Completada', title: 'Completada', color: 'bg-emerald-100' }
];

const priorityColors = {
  'Baja': 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  'Media': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  'Alta': 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200',
  'Urgente': 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
};

export default function TaskKanbanView({ tasks, onTaskClick }) {
  const queryClient = useQueryClient();

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Task.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
  });

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const { draggableId, destination } = result;
    const newStatus = destination.droppableId;
    
    await updateTaskMutation.mutateAsync({
      id: draggableId,
      data: { status: newStatus }
    });
  };

  const isOverdue = (task) => {
    if (task.status === 'Completada' || task.status === 'Cancelada') return false;
    return new Date(task.due_date) < new Date();
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(t => t.status === status && t.status !== 'Cancelada');
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusColumns.map((column) => (
          <div key={column.id} className="flex flex-col">
            <div className={`${column.color} rounded-t-lg p-3 border-b-2 border-slate-300 dark:border-slate-600`}>
              <h3 className="font-semibold text-sm flex items-center justify-between">
                {column.title}
                <Badge variant="outline" className="ml-2">
                  {getTasksByStatus(column.id).length}
                </Badge>
              </h3>
            </div>

            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 p-2 space-y-2 min-h-[200px] rounded-b-lg ${
                    snapshot.isDraggingOver ? 'bg-slate-100 dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-900'
                  }`}
                >
                  {getTasksByStatus(column.id).map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <Card
                            className={`cursor-pointer hover:shadow-md transition-shadow ${
                              snapshot.isDragging ? 'shadow-lg rotate-2' : ''
                            } ${isOverdue(task) ? 'border-red-300' : ''}`}
                            onClick={() => onTaskClick(task)}
                          >
                            <CardContent className="p-3">
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-medium text-sm line-clamp-2 dark:text-white">
                                    {task.title}
                                  </h4>
                                  <Badge className={`${priorityColors[task.priority]} text-xs flex-shrink-0`}>
                                    {task.priority}
                                  </Badge>
                                </div>

                                {task.description && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                    {task.description}
                                  </p>
                                )}

                                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    <span className={isOverdue(task) ? 'text-red-600 font-medium' : ''}>
                                      {formatDate(task.due_date)}
                                    </span>
                                  </div>
                                  {isOverdue(task) && (
                                    <AlertCircle className="h-4 w-4 text-red-500" />
                                  )}
                                </div>

                                {task.assigned_to && (
                                  <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                                    <User className="h-3 w-3" />
                                    <span className="truncate">{task.assigned_to}</span>
                                  </div>
                                )}

                                {task.tags && task.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {task.tags.slice(0, 2).map((tag, idx) => (
                                      <Badge key={idx} variant="outline" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}