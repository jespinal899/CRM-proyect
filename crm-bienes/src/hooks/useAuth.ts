import { useAuthStore } from '../store/auth.store'
import type { Rol } from '../store/auth.store'

// ─── Permisos por módulo ──────────────────────────────────────────────────────

/**
 * Mapa de permisos: define qué roles pueden hacer qué acciones.
 * Fácil de extender cuando agregues nuevos módulos.
 */
const permisos: Record<string, Rol[]> = {
    // Artes
    'artes.upload':   ['admin', 'marketing'],
    'artes.delete':   ['admin', 'marketing'],
    'artes.download': ['admin', 'marketing', 'ventas'],
    'artes.view':     ['admin', 'marketing', 'ventas'],

    // Leads
    'leads.create':   ['admin', 'ventas'],
    'leads.update':   ['admin', 'ventas'],
    'leads.assign':   ['admin'],
    'leads.delete':   ['admin'],
    'leads.view':     ['admin', 'marketing', 'ventas'],

    // Propiedades / Proyectos — solo marketing y admin pueden crear/editar
    'propiedades.create': ['admin', 'marketing'],
    'propiedades.edit':   ['admin', 'marketing'],
    'propiedades.view':   ['admin', 'marketing', 'ventas'],

    'proyectos.create': ['admin', 'marketing'],
    'proyectos.edit':   ['admin', 'marketing'],
    'proyectos.view':   ['admin', 'marketing', 'ventas'],
}

// ─── Hook principal ───────────────────────────────────────────────────────────

export const useAuth = () => {
    const { user, token, isAuthenticated, login, logout } = useAuthStore()

    /**
     * Verifica si el usuario actual tiene permiso para una acción.
     * @example can('artes.upload') → true si es admin o marketing
     */
    const can = (accion: string): boolean => {
        if (!user) return false
        const rolesPermitidos = permisos[accion]
        if (!rolesPermitidos) return false
        return rolesPermitidos.includes(user.rol)
    }

    const isAdmin     = user?.rol === 'admin'
    const isMarketing = user?.rol === 'marketing' || user?.rol === 'admin'
    const isVentas    = user?.rol === 'ventas'

    return {
        user,
        token,
        isAuthenticated,
        login,
        logout,
        can,
        isAdmin,
        isMarketing,
        isVentas,
    }
}
