import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from './utils';
import { base44 } from '@/api/base44Client';
import {
  Users,
  UserCog,
  Menu,
  X,
  LogOut,
  ClipboardList,
  DollarSign,
  Calendar,
  Key,
  BarChart3,
  Cake,
  Settings } from
'lucide-react';
import { Button } from '@/components/ui/button';
import ThemeToggle from '@/components/layout/ThemeToggle';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import NotesPanel from '@/components/layout/NotesPanel';
import { usePermissions } from '@/components/permissions/usePermissions';

import InitialUsersSetup from '@/components/admin/InitialUsersSetup';
import { assignRoleFromInvitation } from '@/lib/assignRoleFromInvitation';
import GlobalSearchBar from '@/components/search/GlobalSearchBar';
import NavItem from '@/components/layout/NavItem';
import HelpButton from '@/components/help/HelpButton';

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isDark, setIsDark] = useState(false);
  const [assigningRole, setAssigningRole] = useState(false);
  const location = useLocation();
  const { can, isAdmin, isAsesor, isUnknownRole, loading: loadingPerms, currentUser: permUser } = usePermissions();
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (!isAuth) {
          base44.auth.redirectToLogin(window.location.pathname + window.location.search);
          return;
        }
        const userData = await base44.auth.me();
        setUser(userData);
        // Auto-assign role from pending invitation if user has no specific role
        if (userData && (userData.role === 'user' || !userData.role)) {
          setAssigningRole(true);
          assignRoleFromInvitation(userData).then(assigned => {
            if (assigned) window.location.reload();
            else setAssigningRole(false);
          });
        }
      } catch (e) {
        base44.auth.redirectToLogin(window.location.pathname + window.location.search);
      }
    };
    loadUser();

    const savedTheme = localStorage.getItem('portal_theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Si el usuario no tiene acceso a Mesa de Control y está en la raíz, redirigir a Clients
  const needsRedirect = !loadingPerms && permUser && !isUnknownRole && location.pathname === '/' && !can('mesa_control', 'view') && can('clients', 'view');

  useEffect(() => {
    if (needsRedirect) {
      navigate('/Clients', { replace: true });
    }
  }, [needsRedirect]);

  const toggleDarkMode = (dark) => {
    setIsDark(dark);
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('portal_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('portal_theme', 'light');
    }
  };

  const navigation = [
  { name: 'Mesa de Control', page: 'MesaControl', icon: ClipboardList, requirePermission: { entity: 'mesa_control', action: 'view' } },
  { name: 'Comisiones', page: 'Comisiones', icon: DollarSign, requirePermission: { entity: 'comisiones', action: 'view' } },
  { name: 'Asesores', page: 'Advisors', icon: UserCog, requirePermission: { entity: 'advisors', action: 'view' }, hideForAsesor: true },
  { name: 'Clientes', page: 'Clients', icon: Users, requirePermission: { entity: 'clients', action: 'view' } },
  { name: 'Reportes', page: 'Reportes', icon: BarChart3, requirePermission: { entity: 'reports', action: 'download' } },
  { name: 'Roles', page: 'RolesAdmin', icon: Key, adminOnly: true },
  { name: 'Renovaciones', page: 'SabanaPagos', icon: Calendar, requirePermission: { entity: 'credits', action: 'view' } },
  { name: 'Cumpleaños', page: 'Birthdays', icon: Cake, requirePermission: null },
  { name: 'Panel Admin', page: 'AdminPanel', icon: Settings, adminOnly: true }];


  const handleLogout = () => {
    base44.auth.logout();
  };

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-slate-900' : 'bg-slate-50'}`}>
      <style>{`
        :root {
          --primary: 156 39% 24%;
          --primary-foreground: 0 0% 100%;
        }
        .dark {
          --background: 222.2 84% 4.9%;
          --foreground: 210 40% 98%;
        }
      `}</style>
      
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">Portal Makleri</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle isDark={isDark} onToggle={toggleDarkMode} />
            <NotificationCenter />
          </div>
        </div>
      </div>

      {/* Desktop header */}
      <div className="hidden lg:flex fixed top-0 left-64 right-0 z-40 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-3 items-center justify-between gap-4">
        <GlobalSearchBar />
        <div className="flex items-center gap-4">
          <ThemeToggle isDark={isDark} onToggle={toggleDarkMode} />
          <NotificationCenter />
        </div>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-40 h-screen w-64 bg-emerald-900 text-white
        transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="px-4 py-4 border-b border-emerald-800 flex flex-col items-center justify-center gap-1">
            <span className="text-white font-bold text-lg leading-tight">Portal</span>
            <span className="text-emerald-300 font-bold text-xl leading-tight">Makleri</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {!isUnknownRole && navigation.map((item) => {
              if (item.adminOnly && !isAdmin) return null;
              if (item.hideFor && item.hideFor.includes(user?.role)) return null;
              if (item.hideForAsesor && isAsesor) return null;
              // Ocultar "Asesores" también para rol user/desconocido
              if (item.hideForAsesor && !isAdmin && !['Mesa de Control', 'Asistente de Dirección', 'Coordinador', 'Editor', 'Visualizador'].includes(user?.role)) return null;
              if (item.requirePermission && !can(item.requirePermission.entity, item.requirePermission.action)) return null;
              // Cumpleaños: solo si tiene acceso a clientes
              if (item.page === 'Birthdays' && !can('clients', 'view')) return null;
              const isActive = currentPageName === item.page;
              return (
                <NavItem
                  key={item.page}
                  item={item}
                  isActive={isActive}
                  onClose={() => setSidebarOpen(false)} />);
            })}
          </nav>

          {/* User info */}
          {user &&
          <div className="px-3 py-4 border-t border-emerald-800">
              <Link
                to={createPageUrl('UserProfile')}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-4 py-3 bg-emerald-800/50 rounded-lg hover:bg-emerald-800 transition-colors group"
              >
                <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
                  {user.avatar_url
                    ? <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                    : (user.full_name || user.email || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
                  }
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate group-hover:text-emerald-100">{user.full_name || user.email}</p>
                  <p className="text-xs text-emerald-300 capitalize truncate">{user.role || 'Usuario'}</p>
                </div>
              </Link>
              <Button
              variant="ghost"
              className="w-full mt-2 text-emerald-200 hover:text-white hover:bg-emerald-800"
              onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar sesión
              </Button>
            </div>
          }
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen &&
      <div
        className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        onClick={() => setSidebarOpen(false)} />
      }

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-14">
        <div className="p-4 lg:p-6">
          {(loadingPerms || needsRedirect || assigningRole) && !isUnknownRole ? (
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            </div>
          ) : isUnknownRole ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
              <div className="h-16 w-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <Key className="h-8 w-8 text-slate-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Sin acceso asignado</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
                  Tu cuenta aún no tiene un rol asignado. Contacta a un administrador para que te asigne los permisos correspondientes.
                </p>
              </div>
              <button
                onClick={() => base44.auth.logout()}
                className="text-sm text-emerald-600 hover:underline mt-2"
              >
                Cerrar sesión
              </button>
            </div>
          ) : children}
        </div>
      </main>

      {/* Help Button - positioned above Notes */}
      <div className="fixed bottom-20 right-4 z-50 lg:bottom-4 lg:right-20">
        <HelpButton pageName={currentPageName} />
      </div>

      {/* Notes Panel */}
      <NotesPanel />

      {/* Initial Users Setup */}
      <InitialUsersSetup />
    </div>
  );
}