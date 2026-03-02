import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from './utils';
import { base44 } from '@/api/base44Client';
import { 
        LayoutDashboard, 
        Users, 
        UserCog,
        Menu,
        X,
        LogOut,
        ClipboardList,
        DollarSign,
        Calendar,
        Shield,
        FileText,
        Key,
        Flame,
        CheckSquare,
        Workflow,
        TrendingUp,
        UserPlus,
        BarChart3,
        Search
      } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ThemeToggle from '@/components/layout/ThemeToggle';
import NotificationCenter from '@/components/notifications/NotificationCenter';
import NotesPanel from '@/components/layout/NotesPanel';
import { usePermissions } from '@/components/permissions/usePermissions';
import InitialUsersSetup from '@/components/admin/InitialUsersSetup';
import GlobalSearchBar from '@/components/search/GlobalSearchBar';
import NavItem from '@/components/layout/NavItem';
import HelpButton from '@/components/help/HelpButton';

export default function Layout({ children, currentPageName }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isDark, setIsDark] = useState(false);
  const location = useLocation();
  const { can, isAdmin } = usePermissions();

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
      } catch (e) {
        base44.auth.redirectToLogin(window.location.pathname + window.location.search);
      }
    };
    loadUser();

    // Load dark mode preference
    const savedTheme = localStorage.getItem('portal_theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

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
    { name: 'Panel', page: 'Dashboard', icon: LayoutDashboard, requirePermission: null },
    { name: 'CRM', page: 'CRMDashboard', icon: TrendingUp, requirePermission: { entity: 'communications', action: 'view' } },
    { name: 'Clientes', page: 'Clients', icon: Users, requirePermission: { entity: 'clients', action: 'view' } },
    { name: 'Onboarding', page: 'ClientOnboarding', icon: UserPlus, requirePermission: { entity: 'clients', action: 'create' } },
    { name: 'Tareas', page: 'Tasks', icon: CheckSquare, requirePermission: { entity: 'tasks', action: 'view' } },
    { name: 'Scoring de Leads', page: 'LeadScoring', icon: Flame, requirePermission: { entity: 'clients', action: 'view' } },
    { name: 'Sábana de Pagos', page: 'SabanaPagos', icon: Calendar, requirePermission: { entity: 'credits', action: 'view' } },
    { name: 'Mesa de Control', page: 'MesaControl', icon: ClipboardList, requirePermission: { entity: 'credits', action: 'edit' } },
    { name: 'Comisiones', page: 'Comisiones', icon: DollarSign, requirePermission: { entity: 'credits', action: 'view' } },
    { name: 'Reportes', page: 'Reportes', icon: BarChart3, requirePermission: { entity: 'credits', action: 'view' } },
    { name: 'Dashboard Personalizado', page: 'CustomDashboard', icon: FileText, requirePermission: { entity: 'credits', action: 'view' } },
    { name: 'Asesores', page: 'Advisors', icon: UserCog, requirePermission: { entity: 'advisors', action: 'view' } },
    { name: 'Workflows', page: 'WorkflowAdmin', icon: Workflow, requirePermission: { entity: 'workflows', action: 'view' } },
    { name: 'Usuarios', page: 'UsersAdmin', icon: Shield, requirePermission: { entity: 'users', action: 'view' } },
    { name: 'Roles', page: 'RolesAdmin', icon: Key, adminOnly: true },
    { name: 'Búsqueda', page: 'GlobalSearch', icon: Search, requirePermission: null },
  ];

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
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6987d168acdcd3bbe9b8a0cf/a84ce9010_Logomodernoentonosverdes.png"
              alt="Portal Makleri"
              className="h-8 w-auto object-contain"
            />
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
          <div className="px-4 py-4 border-b border-emerald-800 flex items-center justify-center">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6987d168acdcd3bbe9b8a0cf/a84ce9010_Logomodernoentonosverdes.png"
              alt="Portal Makleri"
              className="h-14 w-auto object-contain"
              style={{ filter: 'brightness(0) invert(1)' }}
            />
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              if (item.adminOnly && !isAdmin) return null;
              if (item.requirePermission && !can(item.requirePermission.entity, item.requirePermission.action)) return null;
              const isActive = currentPageName === item.page;
              return (
                <NavItem
                  key={item.page}
                  item={item}
                  isActive={isActive}
                  onClose={() => setSidebarOpen(false)}
                />
              );
            })}
          </nav>

          {/* User info */}
          {user && (
            <div className="px-3 py-4 border-t border-emerald-800">
              <div className="px-4 py-3 bg-emerald-800/50 rounded-lg">
                <p className="text-sm font-medium truncate">{user.full_name || user.email}</p>
                <p className="text-xs text-emerald-300 capitalize">{user.role || 'Usuario'}</p>
              </div>
              <Button 
                variant="ghost" 
                className="w-full mt-2 text-emerald-200 hover:text-white hover:bg-emerald-800"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar sesión
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-14">
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>

      {/* Help Button */}
      <HelpButton pageName={currentPageName} />

      {/* Notes Panel */}
      <NotesPanel />

      {/* Initial Users Setup */}
      <InitialUsersSetup />
      </div>
      );
      }