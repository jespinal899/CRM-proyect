import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from "@/components/custom/Logo"
import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { AlertCircle } from "lucide-react"
import crmApi from "@/api/crmApi"
import { mapBackendUserToAuthUser } from "@/store/auth.store"


export const LoginPage = () => {
    const navigate = useNavigate()
    const { login } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await crmApi.post('/auth/login', {
                email: email.trim().toLowerCase(),
                password: password,
            })

            const { token, user: backendUser } = response.data
            const authUser = mapBackendUserToAuthUser(backendUser)

            login(token, authUser)
            navigate('/dashboard')
        } catch (err: any) {
            console.error(err)
            const msg = err.response?.data?.message || 'Error al iniciar sesión. Comprueba tus credenciales.'
            setError(Array.isArray(msg) ? msg.join(', ') : msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col gap-6">
            <Card className="overflow-hidden p-0">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <form className="p-6 md:p-8" onSubmit={handleLogin}>
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-col items-center text-center">
                                <h2 className="text-xl font-bold tracking-widest text-gray-900 uppercase mt-1">Inmobiliaria & Capital</h2>
                                <p className="text-sm text-muted-foreground mt-1">Inicia sesión para continuar</p>
                                <div className="h-px w-64 mx-auto mt-3 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-60"></div>
                            </div>




                            <div className="grid gap-2">
                                <Label htmlFor="email">Usuario</Label>
                                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Ingresa tu usuario" required />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Ingresa tu contraseña</Label>

                                </div>
                                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="contraseña" />
                            </div>



                            {/* RECORDAR */}
                            <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-600">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="checkbox" className="w-4 h-4 accent-blue-950 border-gray-300 rounded cursor-pointer" />
                                    <span>Recordar sesión</span>
                                </label>

                                <a href="#" className="text-blue-950 font-semibold hover:text-blue-800 mt-3 sm:mt-0">
                                    Olvidé mi contraseña
                                </a>
                            </div>


                            {/* Error */}
                            {error && (
                                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">
                                    <AlertCircle size={15} className="shrink-0" />
                                    {error}
                                </div>
                            )}

                            <Button type="submit" disabled={loading} className="w-full bg-blue-950 hover:bg-blue-900 p-5">
                                {loading ? 'Verificando...' : 'Iniciar Sesión'}
                            </Button>
                            <div className="text-center text-sm">
                                No tienes cuenta?{" "}
                                <Link to="/auth/register" className="underline underline-offset-4">
                                    Contacte a IT
                                </Link>
                            </div>
                        </div>
                    </form>
                    <div className="relative hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900">
                        {/* Círculos decorativos de fondo */}
                        <div className="absolute top-8 right-8 w-32 h-32 rounded-full bg-amber-500/10 blur-2xl"></div>
                        <div className="absolute bottom-8 left-8 w-40 h-40 rounded-full bg-blue-400/10 blur-3xl"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-white/5 blur-3xl"></div>

                        {/* Contenido central */}
                        <div className="relative z-10 flex flex-col items-center gap-6 px-8 text-center">
                            <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20 shadow-2xl">
                                <Logo size="lg" className="drop-shadow-2xl" />
                            </div>
                            <div>
                                <h3 className="text-white text-2xl font-bold tracking-widest uppercase">Aura Group</h3>
                                <p className="text-amber-400 text-sm font-semibold tracking-widest uppercase mt-1">Inmobiliaria & Capital</p>
                                <div className="h-px w-40 mx-auto mt-3 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-70"></div>
                                <p className="text-blue-200/70 text-xs mt-4 max-w-[200px] leading-relaxed">
                                    Gestión integral de propiedades y activos inmobiliarios
                                </p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
                Haciendo click estas de acuerdo con <a href="#">Terminos de Servicio</a> y <a href="#">Politicas de Privacidad</a>.
            </div>
        </div>
    )
}

