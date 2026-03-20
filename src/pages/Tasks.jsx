import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ListTodo, LayoutGrid, Filter, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import TaskKanbanView from '@/components/tasks/TaskKanbanView';
import TaskListView from '@/components/tasks/TaskListView';
import TaskFormDialog from '@/components/tasks/TaskFormDialog';
import { toast } from 'sonner';
import ProtectedAction from '@/components/permissions/ProtectedAction';
import { useAuditLog } from '@/components/audit/useAuditLog';

export default function Tasks() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('kanban');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterAssigned, setFilterAssigned] = useState('all');
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const queryClient = useQueryClient();
  const { logChange } = useAuditLog();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list('-created_date')
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      try {
        return await base44.entities.User.list();
      } catch {
        // Non-admin users can't list all users, return current user only
        const me = await base44.auth.me();
        return me ? [me] : [];
      }
    }
  });

  const createTaskMutation = useMutation({
    mutationFn: (data) => base44.entities.Task.create(data),
    onSuccess: async (newTask) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      
      // Create notification for assigned user
      await base44.entities.Notification.create({
        user_email: newTask.assigned_to,
        type: 'task_assignment',
        title: 'Nueva tarea asignada',
        message: `Se te ha asignado la tarea: ${newTask.title}`,
        link_url: '/Tasks'
      });
      
      toast.success('Tarea creada');
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data, oldData }) => {
      const result = await base44.entities.Task.update(id, data);
      await logChange('Task', id, 'update', oldData, data);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Tarea actualizada');
    }
  });

  const handleSaveTask = async (data) => {
    if (editingTask) {
      await updateTaskMutation.mutateAsync({ id: editingTask.id, data, oldData: editingTask });
    } else {
      const newTask = await createTaskMutation.mutateAsync(data);
      await logChange('Task', newTask.id, 'create', null, data);
    }
    setEditingTask(null);
  };

  const handleTaskClick = (task) => {
    setEditingTask(task);
    setTaskFormOpen(true);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await updateTaskMutation.mutateAsync({
      id: taskId,
      data: { status: newStatus }
    });
  };

  // Check for overdue tasks and create notifications
  useEffect(() => {
    const checkOverdueTasks = async () => {
      if (!currentUser) return;
      
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      for (const task of tasks) {
        if (task.status === 'Completada' || task.status === 'Cancelada') continue;
        
        const dueDate = new Date(task.due_date);
        const isOverdue = dueDate < today;
        const isDueSoon = dueDate <= tomorrow && dueDate >= today;
        
        if (isOverdue || isDueSoon) {
          // Check if notification already exists
          const existingNotifications = await base44.entities.Notification.filter({
            user_email: task.assigned_to,
            related_id: task.id
          });
          
          if (existingNotifications.length === 0) {
            await base44.entities.Notification.create({
              user_email: task.assigned_to,
              type: 'task_assignment',
              title: isOverdue ? 'Tarea vencida' : 'Tarea próxima a vencer',
              message: `${task.title} - Fecha límite: ${task.due_date}`,
              link_url: '/Tasks',
              related_id: task.id
            });
          }
        }
      }
    };
    
    checkOverdueTasks();
  }, [tasks, currentUser]);

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
    if (filterAssigned !== 'all' && task.assigned_to !== filterAssigned) return false;
    return true;
  });

  const overdueTasks = filteredTasks.filter(t => 
    t.status !== 'Completada' && 
    t.status !== 'Cancelada' && 
    new Date(t.due_date) < new Date()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gestión de Tareas</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Organiza y da seguimiento a las tareas del equipo
          </p>
        </div>
        <ProtectedAction entity="tasks" action="create">
          <Button
            onClick={() => {
              setEditingTask(null);
              setTaskFormOpen(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nueva tarea
          </Button>
        </ProtectedAction>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total</p>
                <p className="text-2xl font-bold dark:text-white">{tasks.length}</p>
              </div>
              <ListTodo className="h-8 w-8 text-slate-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Pendientes</p>
                <p className="text-2xl font-bold text-blue-600">
                  {tasks.filter(t => t.status === 'Por hacer' || t.status === 'En progreso').length}
                </p>
              </div>
              <LayoutGrid className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Completadas</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {tasks.filter(t => t.status === 'Completada').length}
                </p>
              </div>
              <Badge className="bg-emerald-100 text-emerald-700 h-8 px-3">
                {tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'Completada').length / tasks.length) * 100) : 0}%
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm dark:bg-slate-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Vencidas</p>
                <p className="text-2xl font-bold text-red-600">{overdueTasks.length}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm dark:bg-slate-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Filter className="h-5 w-5 text-slate-400" />
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Prioridad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las prioridades</SelectItem>
                <SelectItem value="Urgente">Urgente</SelectItem>
                <SelectItem value="Alta">Alta</SelectItem>
                <SelectItem value="Media">Media</SelectItem>
                <SelectItem value="Baja">Baja</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterAssigned} onValueChange={setFilterAssigned}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Asignado a" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los usuarios</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.email} value={user.email}>
                    {user.full_name || user.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2 ml-auto">
              <Button
                variant={view === 'kanban' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setView('kanban')}
              >
                <LayoutGrid className="h-4 w-4 mr-1" />
                Kanban
              </Button>
              <Button
                variant={view === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setView('list')}
              >
                <ListTodo className="h-4 w-4 mr-1" />
                Lista
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task Views */}
      {view === 'kanban' ? (
        <TaskKanbanView tasks={filteredTasks} onTaskClick={handleTaskClick} />
      ) : (
        <TaskListView
          tasks={filteredTasks}
          onTaskClick={handleTaskClick}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Task Form Dialog */}
      <TaskFormDialog
        open={taskFormOpen}
        onOpenChange={setTaskFormOpen}
        task={editingTask}
        users={users}
        onSave={handleSaveTask}
      />
    </div>
  );
}