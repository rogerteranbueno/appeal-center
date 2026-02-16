import { base44 } from '@/api/base44Client';

export function useAuditLog() {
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
        // Compare old and new data
        const changedFields = [];
        for (const key in newData) {
          if (oldData[key] !== newData[key] && key !== 'updated_date') {
            changes[key] = {
              old: oldData[key],
              new: newData[key]
            };
            changedFields.push(key);
          }
        }
        
        if (changedFields.length > 0) {
          description = `Actualizó ${changedFields.join(', ')}`;
        } else {
          return; // No changes detected
        }
      }
      
      await base44.entities.AuditLog.create({
        entity_type: entityType,
        entity_id: entityId,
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

  return { logChange };
}