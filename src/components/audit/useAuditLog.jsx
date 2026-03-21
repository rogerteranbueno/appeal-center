import { base44 } from '@/api/base44Client';

export function useAuditLog() {
  // Registra creación, actualización o eliminación de entidades
  const logChange = async (entityType, entityId, action, oldData, newData) => {
    try {
      const currentUser = await base44.auth.me();
      const changes = {};
      let description = '';

      if (action === 'create') {
        description = `Creó ${entityType}`;
      } else if (action === 'delete') {
        description = `Eliminó ${entityType}`;
      } else if (action === 'update' && oldData && newData) {
        const changedFields = [];
        for (const key in newData) {
          if (oldData[key] !== newData[key] && key !== 'updated_date') {
            changes[key] = { old: oldData[key], new: newData[key] };
            changedFields.push(key);
          }
        }
        if (changedFields.length > 0) {
          description = `Actualizó ${changedFields.join(', ')} en ${entityType}`;
        } else {
          return;
        }
      }

      await base44.entities.AuditLog.create({
        entity_type: entityType,
        entity_id: entityId || 'system',
        action,
        changed_by: currentUser.email,
        changed_by_name: currentUser.full_name || currentUser.email,
        changes,
        description
      });
    } catch (error) {
      console.error('Error logging audit:', error);
    }
  };

  // Registra cualquier acción libre: descargas, exportaciones, pagos, etc.
  const logAction = async (entityType, entityId, action, description, metadata = {}) => {
    try {
      const currentUser = await base44.auth.me();
      await base44.entities.AuditLog.create({
        entity_type: entityType,
        entity_id: entityId || 'system',
        action,
        changed_by: currentUser.email,
        changed_by_name: currentUser.full_name || currentUser.email,
        changes: metadata,
        description
      });
    } catch (error) {
      console.error('Error logging action:', error);
    }
  };

  return { logChange, logAction };
}