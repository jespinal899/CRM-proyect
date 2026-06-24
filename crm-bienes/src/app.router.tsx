import { createBrowserRouter, Navigate } from "react-router-dom";
import { CrmApp } from "./crmApp";
import { LoginPage } from "./auth/pages/login";
import { AuthLayout } from "./auth/layouts/AuthLayouts";
import { DashboardLayout } from "./dashboard/layouts/DashboardLayout";
import { DashboardHome } from "./dashboard/pages/DashboardHome";
import { ProyectosPage } from "./dashboard/pages/ProyectosPage";
import { PropiedadesPage } from "./dashboard/pages/PropiedadesPage";
import { LeadsPage } from "./dashboard/pages/LeadsPage";
import { MetricasPage } from "./dashboard/pages/MetricasPage";
import { ArtesPage } from "./dashboard/pages/ArtesPage";
import { UsuariosPage } from "./dashboard/pages/UsuariosPage";

export const appRouter = createBrowserRouter([
    // Redirige la raíz al login
    {
        path: '/',
        element: <Navigate to="/login" replace />
    },

    // Rutas de autenticación
    {
        element: <AuthLayout />,
        children: [
            {
                path: '/login',
                element: <LoginPage />
            },
        ]
    },

    // Rutas del dashboard
    {
        path: '/dashboard',
        element: <DashboardLayout />,
        children: [
            {
                index: true,
                element: <Navigate to="inicio" replace />
            },
            {
                path: 'inicio',
                element: <DashboardHome />
            },
            // Marketing
            {
                path: 'marketing/proyectos',
                element: <ProyectosPage />
            },
            {
                path: 'marketing/propiedades',
                element: <PropiedadesPage />
            },
            {
                path: 'marketing/artes',
                element: <ArtesPage />
            },
            // Ventas
            {
                path: 'ventas/leads',
                element: <LeadsPage />
            },
            {
                path: 'ventas/metricas',
                element: <MetricasPage />
            },
            // Administración
            {
                path: 'usuarios',
                element: <UsuariosPage />
            },
        ]
    },

    // Fallback legacy
    {
        path: '/dashboard-legacy',
        element: <CrmApp />
    },
])
