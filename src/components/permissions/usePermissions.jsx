import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export function usePermissions() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserPermissions = async () => {
      try {
        const user = await base44.auth.me();
        setCurrentUser(user);
        
        // Admin siempre tiene todos los permisos
        if (user.role === 'admin') {
          setUserRole({
            name: 'admin',
            permissions: {
              clients: { view: true, create: true, edit: true, delete: true },
              credits: { view: true, create: true, edit: true, delete: true },
              advisors: { view: true, create: true, edit: true, delete: true },
              tasks: { view: true, create: true, edit: true, delete: true },
              documents: { view: true, create: true, edit: true, delete: true },
              workflows: { view: true, create: true, edit: true, delete: true },
              communications: { view: true, create: true, edit: true, delete: true },
              opportunities: { view: true, create: true, edit: true, delete: true },
              users: { view: true, create: true, edit: true, delete: true }
            }
          });
        } else {
          // Buscar rol del usuario
          const roles = await base44.entities.Role.filter({ name: user.role });
          if (roles[0]) {
            setUserRole(roles[0]);
          } else {
            // Rol por defecto para usuarios sin rol definido
            setUserRole({
              name: 'user',
              permissions: {
                clients: { view: true, create: false, edit: false, delete: false },
                credits: { view: true, create: false, edit: false, delete: false },
                advisors: { view: true, create: false, edit: false, delete: false },
                tasks: { view: true, create: true, edit: true, delete: false },
                documents: { view: true, create: true, edit: false, delete: false },
                workflows: { view: false, create: false, edit: false, delete: false },
                communications: { view: true, create: true, edit: true, delete: false },
                opportunities: { view: true, create: true, edit: true, delete: false },
                users: { view: false, create: false, edit: false, delete: false }
              }
            });
          }
        }
      } catch (error) {
        console.error('Error loading permissions:', error);
      }
      setLoading(false);
    };

    loadUserPermissions();
  }, []);

  const can = (entity, action) => {
    if (loading) return true; // Allow rendering while loading (don't block UI)
    if (!userRole) return false;
    if (currentUser?.role === 'admin') return true;
    return userRole.permissions?.[entity]?.[action] || false;
  };

  const canAny = (entity, actions) => {
    return actions.some(action => can(entity, action));
  };

  const canAll = (entity, actions) => {
    return actions.every(action => can(entity, action));
  };

  return {
    currentUser,
    userRole,
    loading,
    can,
    canAny,
    canAll,
    isAdmin: currentUser?.role === 'admin'
  };
}