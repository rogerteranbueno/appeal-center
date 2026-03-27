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
import ClientOnboarding from './pages/ClientOnboarding';
import Clients from './pages/Clients';
import Comisiones from './pages/Comisiones';
import CustomDashboard from './pages/CustomDashboard';
import Dashboard from './pages/Dashboard';
import Demo from './pages/Demo';
import DemoPortal from './pages/DemoPortal';
import GlobalSearch from './pages/GlobalSearch';
import Landing from './pages/Landing';
import LeadScoring from './pages/LeadScoring';
import MesaControl from './pages/MesaControl';
import NotificationSettings from './pages/NotificationSettings';
import Opportunities from './pages/Opportunities';
import Reportes from './pages/Reportes';
import RolesAdmin from './pages/RolesAdmin';
import SabanaPagos from './pages/SabanaPagos';
import Tasks from './pages/Tasks';
import UserProfile from './pages/UserProfile';
import UsersAdmin from './pages/UsersAdmin';
import WorkflowAdmin from './pages/WorkflowAdmin';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Advisors": Advisors,
    "Birthdays": Birthdays,
    "CRMDashboard": CRMDashboard,
    "ClientDetail": ClientDetail,
    "ClientOnboarding": ClientOnboarding,
    "Clients": Clients,
    "Comisiones": Comisiones,
    "CustomDashboard": CustomDashboard,
    "Dashboard": Dashboard,
    "Demo": Demo,
    "DemoPortal": DemoPortal,
    "GlobalSearch": GlobalSearch,
    "Landing": Landing,
    "LeadScoring": LeadScoring,
    "MesaControl": MesaControl,
    "NotificationSettings": NotificationSettings,
    "Opportunities": Opportunities,
    "Reportes": Reportes,
    "RolesAdmin": RolesAdmin,
    "SabanaPagos": SabanaPagos,
    "Tasks": Tasks,
    "UserProfile": UserProfile,
    "UsersAdmin": UsersAdmin,
    "WorkflowAdmin": WorkflowAdmin,
}

export const pagesConfig = {
    mainPage: "MesaControl",
    Pages: PAGES,
    Layout: __Layout,
};