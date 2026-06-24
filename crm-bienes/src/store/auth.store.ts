import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type Rol = 'admin' | 'marketing' | 'ventas'

export interface AuthUser {
    id: number | string
    username: string
    nombre: string
    rol: Rol
    email: string
}

interface AuthState {
    token: string | null
    user: AuthUser | null
    isAuthenticated: boolean
    login: (token: string, user: AuthUser) => void
    logout: () => void
}

// Helper para mapear el usuario del backend al formato del frontend
export const mapBackendUserToAuthUser = (backendUser: {
    id: string
    email: string
    fullName: string
    roles: string[]
}): AuthUser => {
    let rol: Rol = 'ventas' // valor por defecto

    const rolesLower = backendUser.roles.map(r => r.toLowerCase())
    const emailLower = backendUser.email.toLowerCase()

    if (
        rolesLower.includes('admin') || 
        rolesLower.includes('super-user')
    ) {
        rol = 'admin'
    } else if (
        rolesLower.includes('marketing') || 
        emailLower.includes('marketing') || 
        emailLower.includes('mkt')
    ) {
        rol = 'marketing'
    } else if (
        rolesLower.includes('ventas') || 
        emailLower.includes('ventas')
    ) {
        rol = 'ventas'
    }

    return {
        id: backendUser.id,
        username: backendUser.fullName,
        nombre: backendUser.fullName,
        rol: rol,
        email: backendUser.email,
    }
}

// ─── Store ─────────────────────────────────────────────────────────────────────
// Usa `persist` para mantener la sesión en localStorage automáticamente

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            user: null,
            isAuthenticated: false,

            login: (token, user) => set({
                token,
                user,
                isAuthenticated: true,
            }),

            logout: () => set({
                token: null,
                user: null,
                isAuthenticated: false,
            }),
        }),
        {
            name: 'crm-auth', // clave en localStorage
        }
    )
)

