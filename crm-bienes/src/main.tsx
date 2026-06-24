import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router-dom'
import { appRouter } from './app.router'
import { useAuthStore, mapBackendUserToAuthUser } from './store/auth.store'
import crmApi from './api/crmApi'

const AuthInit = ({ children }: { children: React.ReactNode }) => {
    const { token, login, logout } = useAuthStore()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const verifyToken = async () => {
            if (!token) {
                setLoading(false)
                return
            }

            try {
                const response = await crmApi.get('/auth/check-status')
                const { token: newToken, user: backendUser } = response.data
                login(newToken, mapBackendUserToAuthUser(backendUser))
            } catch (error) {
                console.error("Token verification failed:", error)
                logout()
            } finally {
                setLoading(false)
            }
        }

        verifyToken()
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-white text-xs font-semibold tracking-widest uppercase">Cargando CRM Aura...</p>
                </div>
            </div>
        )
    }

    return <>{children}</>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthInit>
      <RouterProvider router={appRouter} />
    </AuthInit>
  </StrictMode>,
)

