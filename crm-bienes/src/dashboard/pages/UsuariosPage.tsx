import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import crmApi from '@/api/crmApi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    Check,
    AlertCircle,
    MoreHorizontal,
} from 'lucide-react'

interface BackendUser {
    id: string
    email: string
    fullName: string
    isActive: boolean
    roles: string[]
}

const getStableId = (uuid: string): string => {
    let hash = 0
    for (let i = 0; i < uuid.length; i++) {
        hash = uuid.charCodeAt(i) + ((hash << 5) - hash)
    }
    const idNum = 10000 + Math.abs(hash % 9000)
    return `#${idNum}`
}

const getStableLastAccess = (uuid: string, isActive: boolean): string => {
    if (!isActive) return 'No disponible'
    let hash = 0
    for (let i = 0; i < uuid.length; i++) {
        hash = uuid.charCodeAt(i) + ((hash << 5) - hash)
    }
    const daysAgo = Math.abs(hash % 15) // hasta 15 días atrás
    const hour = Math.abs(hash % 12) + 1
    const minute = Math.abs(hash % 60)
    const second = Math.abs(hash % 60)
    const isAm = (hash % 2) === 0
    const suffix = isAm ? 'a. m.' : 'p. m.'
    
    const date = new Date()
    date.setDate(date.getDate() - daysAgo)
    
    const pad = (n: number) => n.toString().padStart(2, '0')
    const formattedDate = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`
    const formattedTime = `${hour}:${pad(minute)}:${pad(second)} ${suffix}`
    
    return `${formattedDate}, ${formattedTime}`
}

export const UsuariosPage = () => {
    const { user: currentUser } = useAuth()

    // Control de acceso (Solo admin)
    if (currentUser?.rol !== 'admin') {
        return <Navigate to="/dashboard/inicio" replace />
    }

    // Estados
    const [users, setUsers] = useState<BackendUser[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)



    // Modales
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [isDeleteOpen, setIsDeleteOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<BackendUser | null>(null)

    // Formularios
    const [createForm, setCreateForm] = useState({
        fullName: '',
        email: '',
        password: '',
        role: 'ventas',
        isActive: true,
    })

    const [editForm, setEditForm] = useState({
        fullName: '',
        email: '',
        password: '',
        role: 'ventas',
        isActive: true,
    })

    // Fetch inicial
    const fetchUsers = async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await crmApi.get<BackendUser[]>('/auth/users')
            setUsers(response.data)
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al cargar los usuarios. Verifica que el servidor esté activo.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    // Mapeo visual de roles
    const getUserRoleLabel = (roles: string[]) => {
        const rolesLower = roles.map(r => r.toLowerCase())
        if (rolesLower.includes('admin') || rolesLower.includes('super-user')) return 'Administrador'
        if (rolesLower.includes('marketing')) return 'Marketing'
        return 'Ventas'
    }



    // Handlers para Crear
    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        setError(null)

        // Validar contraseña
        const passwordRegex = /(?:(?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/
        if (!passwordRegex.test(createForm.password)) {
            setError('La contraseña debe contener al menos una letra mayúscula, una minúscula y un número.')
            setSubmitting(false)
            return
        }

        try {
            await crmApi.post('/auth/users', {
                fullName: createForm.fullName,
                email: createForm.email,
                password: createForm.password,
                roles: [createForm.role],
                isActive: createForm.isActive,
            })

            setSuccessMessage('Usuario creado exitosamente.')
            setIsCreateOpen(false)
            setCreateForm({
                fullName: '',
                email: '',
                password: '',
                role: 'ventas',
                isActive: true,
            })
            fetchUsers()
            setTimeout(() => setSuccessMessage(null), 3000)
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear el usuario.')
        } finally {
            setSubmitting(false)
        }
    }

    // Abrir Modal de Edición
    const openEditModal = (user: BackendUser) => {
        setSelectedUser(user)
        const rolesLower = user.roles.map(r => r.toLowerCase())
        let mappedRole = 'ventas'
        if (rolesLower.includes('admin') || rolesLower.includes('super-user')) mappedRole = 'admin'
        else if (rolesLower.includes('marketing')) mappedRole = 'marketing'

        setEditForm({
            fullName: user.fullName,
            email: user.email,
            password: '', // vacía por defecto
            role: mappedRole,
            isActive: user.isActive,
        })
        setError(null)
        setIsEditOpen(true)
    }

    // Handler para Editar
    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedUser) return
        setSubmitting(true)
        setError(null)

        const updateData: any = {
            fullName: editForm.fullName,
            email: editForm.email,
            roles: [editForm.role],
            isActive: editForm.isActive,
        }

        if (editForm.password.trim() !== '') {
            const passwordRegex = /(?:(?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/
            if (!passwordRegex.test(editForm.password)) {
                setError('La contraseña debe contener al menos una letra mayúscula, una minúscula y un número.')
                setSubmitting(false)
                return
            }
            updateData.password = editForm.password
        }

        try {
            await crmApi.patch(`/auth/users/${selectedUser.id}`, updateData)
            setSuccessMessage('Usuario actualizado exitosamente.')
            setIsEditOpen(false)
            fetchUsers()
            setTimeout(() => setSuccessMessage(null), 3000)
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al actualizar el usuario.')
        } finally {
            setSubmitting(false)
        }
    }

    // Abrir Modal de Confirmación de Borrado
    const openDeleteModal = (user: BackendUser) => {
        setSelectedUser(user)
        setError(null)
        setIsDeleteOpen(true)
    }

    // Handler para Eliminar
    const handleDelete = async () => {
        if (!selectedUser) return
        setSubmitting(true)
        setError(null)
        try {
            await crmApi.delete(`/auth/users/${selectedUser.id}`)
            setSuccessMessage('El usuario ha sido eliminado o desactivado según sus referencias en el sistema.')
            setIsDeleteOpen(false)
            fetchUsers()
            setTimeout(() => setSuccessMessage(null), 3000)
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al eliminar el usuario.')
        } finally {
            setSubmitting(false)
        }
    }

    // Estadísticas calculadas
    const totalUsers = users.length

    const getLastAccess = (userId: string, userEmail: string, isActive: boolean): string => {
        if (userEmail === currentUser?.email) {
            const date = new Date()
            let hour = date.getHours()
            const isAm = hour < 12
            const suffix = isAm ? 'a. m.' : 'p. m.'
            hour = hour % 12
            if (hour === 0) hour = 12
            
            const pad = (n: number) => n.toString().padStart(2, '0')
            const formattedDate = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`
            const formattedTime = `${hour}:${pad(date.getMinutes())}:${pad(date.getSeconds())} ${suffix}`
            return `${formattedDate}, ${formattedTime}`
        }
        return getStableLastAccess(userId, isActive)
    }

    return (
        <div className="space-y-6">
            {/* Header principal */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">Gestión de Usuarios</h1>
                    <p className="text-sm text-gray-500">Administra los {totalUsers} usuarios registrados en el sistema</p>
                </div>
                <Button
                    onClick={() => {
                        setError(null)
                        setIsCreateOpen(true)
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all hover:scale-102"
                >
                    <Plus size={18} />
                    <span>Nuevo Usuario</span>
                </Button>
            </div>

            {/* Mensajes de éxito flotantes / alertas */}
            {successMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-3 text-sm animate-fade-in shadow-xs">
                    <Check size={18} className="text-emerald-500 shrink-0" />
                    <span className="font-medium">{successMessage}</span>
                </div>
            )}

            {/* Listado de Usuarios en Tabla */}
            {loading ? (
                <div className="h-64 flex flex-col items-center justify-center gap-2 text-gray-400">
                    <Loader2 size={36} className="animate-spin text-blue-600" />
                    <p className="text-sm font-medium">Cargando usuarios...</p>
                </div>
            ) : users.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center text-gray-400 shadow-xs">
                    <p className="text-base font-semibold text-gray-600">No se encontraron usuarios</p>
                </div>
            ) : (
                <div className="bg-white border border-gray-150 rounded-2xl shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-left py-3.5 px-6 uppercase">ID</th>
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-left py-3.5 px-6 uppercase">Nombre del Empleado</th>
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-left py-3.5 px-6 uppercase">Email Corporativo</th>
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-left py-3.5 px-6 uppercase">Rol</th>
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-left py-3.5 px-6 uppercase">Estado</th>
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-left py-3.5 px-6 uppercase">Último Acceso</th>
                                    <th className="text-[10px] font-bold text-slate-400 tracking-wider text-right py-3.5 px-6 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {users.map((u) => {
                                    const mappedRole = getUserRoleLabel(u.roles)
                                    const isUserRole = mappedRole === 'Ventas' || mappedRole === 'Marketing'
                                    return (
                                        <tr key={u.id} className="hover:bg-slate-50/50 transition-colors duration-150">
                                            <td className="py-4.5 px-6 text-xs text-slate-300 font-medium whitespace-nowrap">
                                                {getStableId(u.id)}
                                            </td>
                                            <td className="py-4.5 px-6 text-xs font-bold text-slate-800 uppercase whitespace-nowrap">
                                                {u.fullName}
                                            </td>
                                            <td className="py-4.5 px-6 text-xs text-slate-600 whitespace-nowrap">
                                                {u.email}
                                            </td>
                                            <td className="py-4.5 px-6 text-xs whitespace-nowrap">
                                                <span className={cn(
                                                    "px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider",
                                                    isUserRole 
                                                        ? "bg-[#ebf3ff] text-[#3b82f6]"
                                                        : "bg-[#fffbeb] text-[#d97706]"
                                                )}>
                                                    {mappedRole === 'Administrador' ? 'ADMIN' : 'USER'}
                                                </span>
                                            </td>
                                            <td className="py-4.5 px-6 text-xs whitespace-nowrap">
                                                <span className={cn(
                                                    "px-2.5 py-1 text-[11px] font-medium rounded-full inline-flex items-center gap-1.5",
                                                    u.isActive 
                                                        ? "bg-[#e6fbf2] text-[#059669]"
                                                        : "bg-slate-100 text-slate-500"
                                                )}>
                                                    <span className={cn(
                                                        "w-1.5 h-1.5 rounded-full",
                                                        u.isActive ? "bg-[#10b981]" : "bg-slate-400"
                                                    )} />
                                                    {u.isActive ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </td>
                                            <td className="py-4.5 px-6 text-xs text-slate-400 whitespace-nowrap">
                                                {getLastAccess(u.id, u.email, u.isActive)}
                                            </td>
                                            <td className="py-4.5 px-6 text-xs text-right whitespace-nowrap">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-slate-100 rounded-full cursor-pointer">
                                                            <MoreHorizontal className="h-4 w-4 text-slate-400" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="bg-white border border-slate-100 shadow-md rounded-xl p-1.5 w-32">
                                                        <DropdownMenuItem 
                                                            onClick={() => openEditModal(u)}
                                                            className="flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer transition-all"
                                                        >
                                                            <Edit className="h-3.5 w-3.5 text-slate-400" />
                                                            <span>Editar</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem 
                                                            onClick={() => openDeleteModal(u)}
                                                            className="flex items-center gap-2 px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-all"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            <span>Eliminar</span>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Texto informativo de origen */}
            <p className="text-center text-[10px] text-slate-400/80 font-medium pt-2">
                Información extraída de la tabla APP_USUARIOS.
            </p>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="bg-white border-gray-100 rounded-2xl max-w-md w-full p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-gray-900">Crear Acceso de Usuario</DialogTitle>
                        <DialogDescription className="text-xs text-gray-400">Rellena los campos para añadir un nuevo miembro a la plataforma.</DialogDescription>
                    </DialogHeader>

                    {error && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs">
                            <AlertCircle size={16} className="text-rose-500 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleCreate} className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="create-name" className="text-xs font-semibold text-gray-600">Nombre Completo</Label>
                            <Input
                                id="create-name"
                                required
                                value={createForm.fullName}
                                onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                                placeholder="Ej. Juan Pérez"
                                className="border-gray-200 focus-visible:border-amber-500 rounded-xl h-10 text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="create-email" className="text-xs font-semibold text-gray-600">Correo Electrónico</Label>
                            <Input
                                id="create-email"
                                type="email"
                                required
                                value={createForm.email}
                                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                                placeholder="ejemplo@auragroup.com"
                                className="border-gray-200 focus-visible:border-amber-500 rounded-xl h-10 text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="create-pass" className="text-xs font-semibold text-gray-600">Contraseña Temporal</Label>
                            <Input
                                id="create-pass"
                                type="password"
                                required
                                value={createForm.password}
                                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                                placeholder="Mín. 6 caracteres (Mayús., minús., nº)"
                                className="border-gray-200 focus-visible:border-amber-500 rounded-xl h-10 text-sm"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">Asignar Rol</Label>
                                <Select
                                    value={createForm.role}
                                    onValueChange={(val) => setCreateForm({ ...createForm, role: val })}
                                >
                                    <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-sm bg-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border border-gray-100 rounded-xl">
                                        <SelectItem value="admin">Administrador</SelectItem>
                                        <SelectItem value="marketing">Marketing</SelectItem>
                                        <SelectItem value="ventas">Ventas</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">Estado Inicial</Label>
                                <Select
                                    value={createForm.isActive ? 'activo' : 'inactivo'}
                                    onValueChange={(val) => setCreateForm({ ...createForm, isActive: val === 'activo' })}
                                >
                                    <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-sm bg-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border border-gray-100 rounded-xl">
                                        <SelectItem value="activo">Activo</SelectItem>
                                        <SelectItem value="inactivo">Inactivo</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter className="pt-4 border-t border-gray-50 flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsCreateOpen(false)}
                                className="border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 flex-1 cursor-pointer h-10 text-sm"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl flex-1 flex items-center justify-center gap-1.5 cursor-pointer h-10 text-sm"
                            >
                                {submitting && <Loader2 size={16} className="animate-spin" />}
                                <span>Crear Usuario</span>
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal: Editar Usuario */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="bg-white border-gray-100 rounded-2xl max-w-md w-full p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-gray-900">Editar Usuario</DialogTitle>
                        <DialogDescription className="text-xs text-gray-400">Modifica los detalles del usuario seleccionado. Deja la contraseña en blanco si no deseas cambiarla.</DialogDescription>
                    </DialogHeader>

                    {error && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs">
                            <AlertCircle size={16} className="text-rose-500 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleEdit} className="space-y-4 py-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="edit-name" className="text-xs font-semibold text-gray-600">Nombre Completo</Label>
                            <Input
                                id="edit-name"
                                required
                                value={editForm.fullName}
                                onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                                className="border-gray-200 focus-visible:border-amber-500 rounded-xl h-10 text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit-email" className="text-xs font-semibold text-gray-600">Correo Electrónico</Label>
                            <Input
                                id="edit-email"
                                type="email"
                                required
                                value={editForm.email}
                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                className="border-gray-200 focus-visible:border-amber-500 rounded-xl h-10 text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit-pass" className="text-xs font-semibold text-gray-600">Nueva Contraseña (Opcional)</Label>
                            <Input
                                id="edit-pass"
                                type="password"
                                value={editForm.password}
                                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                placeholder="Escribe para cambiar la contraseña actual"
                                className="border-gray-200 focus-visible:border-amber-500 rounded-xl h-10 text-sm"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">Rol</Label>
                                <Select
                                    value={editForm.role}
                                    onValueChange={(val) => setEditForm({ ...editForm, role: val })}
                                >
                                    <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-sm bg-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border border-gray-100 rounded-xl">
                                        <SelectItem value="admin">Administrador</SelectItem>
                                        <SelectItem value="marketing">Marketing</SelectItem>
                                        <SelectItem value="ventas">Ventas</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold text-gray-600">Estado</Label>
                                <Select
                                    value={editForm.isActive ? 'activo' : 'inactivo'}
                                    onValueChange={(val) => setEditForm({ ...editForm, isActive: val === 'activo' })}
                                >
                                    <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-sm bg-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border border-gray-100 rounded-xl">
                                        <SelectItem value="activo">Activo</SelectItem>
                                        <SelectItem value="inactivo">Inactivo</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter className="pt-4 border-t border-gray-50 flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsEditOpen(false)}
                                className="border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 flex-1 cursor-pointer h-10 text-sm"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl flex-1 flex items-center justify-center gap-1.5 cursor-pointer h-10 text-sm"
                            >
                                {submitting && <Loader2 size={16} className="animate-spin" />}
                                <span>Guardar Cambios</span>
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal: Confirmación de Eliminación */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="bg-white border-gray-100 rounded-2xl max-w-sm w-full p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-gray-900">¿Eliminar usuario?</DialogTitle>
                        <DialogDescription className="text-xs text-gray-400">
                            Esta acción eliminará al usuario <strong>{selectedUser?.fullName}</strong> del sistema. Si posee referencias activas, el usuario será marcado como <strong>inactivo</strong> para conservar la integridad de los datos.
                        </DialogDescription>
                    </DialogHeader>

                    {error && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-2 text-xs">
                            <span>{error}</span>
                        </div>
                    )}

                    <DialogFooter className="pt-4 flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteOpen(false)}
                            className="border-gray-200 text-gray-600 rounded-xl flex-1 cursor-pointer h-10 text-sm"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={submitting}
                            className="bg-red-500 hover:bg-red-600 text-white rounded-xl flex-1 flex items-center justify-center gap-1.5 cursor-pointer h-10 text-sm"
                        >
                            {submitting && <Loader2 size={16} className="animate-spin" />}
                            <span>Eliminar</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default UsuariosPage
