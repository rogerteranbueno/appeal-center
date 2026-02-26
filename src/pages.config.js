/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Advisors from './pages/Advisors';
import Birthdays from './pages/Birthdays';
import CRMDashboard from './pages/CRMDashboard';
import ClientDetail from './pages/ClientDetail';
import Clients from './pages/Clients';
import Comisiones from './pages/Comisiones';
import Dashboard from './pages/Dashboard';
import LeadScoring from './pages/LeadScoring';
import MesaControl from './pages/MesaControl';
import NotificationSettings from './pages/NotificationSettings';
import Opportunities from './pages/Opportunities';
import Reportes from './pages/Reportes';
import RolesAdmin from './pages/RolesAdmin';
import SabanaPagos from './pages/SabanaPagos';
import Tasks from './pages/Tasks';
import UsersAdmin from './pages/UsersAdmin';
import WorkflowAdmin from './pages/WorkflowAdmin';
import CustomDashboard from './pages/CustomDashboard';
import ClientOnboarding from './pages/ClientOnboarding';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Advisors": Advisors,
    "Birthdays": Birthdays,
    "CRMDashboard": CRMDashboard,
    "ClientDetail": ClientDetail,
    "Clients": Clients,
    "Comisiones": Comisiones,
    "Dashboard": Dashboard,
    "LeadScoring": LeadScoring,
    "MesaControl": MesaControl,
    "NotificationSettings": NotificationSettings,
    "Opportunities": Opportunities,
    "Reportes": Reportes,
    "RolesAdmin": RolesAdmin,
    "SabanaPagos": SabanaPagos,
    "Tasks": Tasks,
    "UsersAdmin": UsersAdmin,
    "WorkflowAdmin": WorkflowAdmin,
    "CustomDashboard": CustomDashboard,
    "ClientOnboarding": ClientOnboarding,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};