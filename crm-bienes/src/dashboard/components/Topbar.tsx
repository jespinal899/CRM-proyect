import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import {
    PanelLeftClose,
    PanelLeftOpen,
    Menu,
    Search,
    LayoutDashboard,
    FolderOpen,
    Building2,
    Users,
    TrendingUp,
    Settings,
    ImagePlay,
    LogOut,
    PlusCircle,
} from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface TopbarProps {
    onToggleSidebar: () => void
    onMobileMenu: () => void
    sidebarCollapsed: boolean
}

interface SearchItem {
    id: string
    label: string
    category: 'Módulos y Páginas' | 'Acciones Rápidas'
    icon: React.ElementType
    path?: string
    action?: () => void
    keywords?: string[]
}

export const Topbar = ({ onToggleSidebar, onMobileMenu, sidebarCollapsed }: TopbarProps) => {
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const [isOpen, setIsOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedIndex, setSelectedIndex] = useState(0)

    // Definición de ítems de búsqueda configurados por rol
    const getSearchItems = (): SearchItem[] => {
        const items: SearchItem[] = [
            {
                id: 'inicio',
                label: 'Inicio',
                category: 'Módulos y Páginas',
                icon: LayoutDashboard,
                path: '/dashboard/inicio',
                keywords: ['dashboard', 'home', 'principal', 'inicio', 'resumen']
            },
            {
                id: 'proyectos',
                label: 'Proyectos',
                category: 'Módulos y Páginas',
                icon: FolderOpen,
                path: '/dashboard/marketing/proyectos',
                keywords: ['proyectos', 'marketing', 'carpetas', 'archivos']
            },
            {
                id: 'propiedades',
                label: 'Propiedades',
                category: 'Módulos y Páginas',
                icon: Building2,
                path: '/dashboard/marketing/propiedades',
                keywords: ['propiedades', 'casas', 'lotes', 'departamentos', 'edificios', 'marketing']
            },
            {
                id: 'artes',
                label: 'Artes',
                category: 'Módulos y Páginas',
                icon: ImagePlay,
                path: '/dashboard/marketing/artes',
                keywords: ['artes', 'diseños', 'imagenes', 'videos', 'marketing', 'multimedia']
            },
            {
                id: 'leads',
                label: 'Leads',
                category: 'Módulos y Páginas',
                icon: Users,
                path: '/dashboard/ventas/leads',
                keywords: ['leads', 'clientes', 'prospectos', 'ventas', 'contactos']
            },
            {
                id: 'metricas',
                label: 'Métricas',
                category: 'Módulos y Páginas',
                icon: TrendingUp,
                path: '/dashboard/ventas/metricas',
                keywords: ['metricas', 'graficas', 'ventas', 'estadisticas', 'rendimiento']
            },
            // Acciones rápidas
            {
                id: 'crear-lead',
                label: 'Crear nuevo Lead',
                category: 'Acciones Rápidas',
                icon: PlusCircle,
                path: '/dashboard/ventas/leads',
                keywords: ['crear lead', 'nuevo lead', 'agregar cliente', 'registrar prospecto']
            },
            {
                id: 'cerrar-sesion',
                label: 'Cerrar Sesión',
                category: 'Acciones Rápidas',
                icon: LogOut,
                action: () => {
                    logout()
                    navigate('/login')
                },
                keywords: ['cerrar sesion', 'logout', 'salir', 'desconectar']
            }
        ]

        // Solo admin/super-user puede gestionar usuarios
        if (user?.rol === 'admin') {
            items.push(
                {
                    id: 'usuarios',
                    label: 'Usuarios (Administración)',
                    category: 'Módulos y Páginas',
                    icon: Settings,
                    path: '/dashboard/usuarios',
                    keywords: ['usuarios', 'administracion', 'gestion', 'crear usuario', 'roles', 'permisos']
                },
                {
                    id: 'crear-usuario',
                    label: 'Registrar nuevo Usuario',
                    category: 'Acciones Rápidas',
                    icon: PlusCircle,
                    path: '/dashboard/usuarios',
                    keywords: ['crear usuario', 'nuevo usuario', 'registrar', 'invitar', 'agregar']
                }
            )
        }

        return items
    }

    const searchItems = getSearchItems()

    // Filtrar los ítems basados en la búsqueda
    const filtered = searchItems.filter(item => {
        if (!searchQuery) return true
        const query = searchQuery.toLowerCase()
        return (
            item.label.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query) ||
            (item.keywords && item.keywords.some(k => k.toLowerCase().includes(query)))
        )
    })

    // Listener global de atajos de teclado
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault()
                setIsOpen(prev => !prev)
                return
            }

            if (!isOpen) return

            if (e.key === 'Escape') {
                e.preventDefault()
                setIsOpen(false)
                return
            }

            if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSelectedIndex(prev => (filtered.length > 0 ? (prev + 1) % filtered.length : 0))
            } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSelectedIndex(prev => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0))
            } else if (e.key === 'Enter') {
                e.preventDefault()
                if (filtered[selectedIndex]) {
                    const selected = filtered[selectedIndex]
                    if (selected.path) {
                        navigate(selected.path)
                    } else if (selected.action) {
                        selected.action()
                    }
                    setIsOpen(false)
                    setSearchQuery('')
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, filtered, selectedIndex, navigate])

    // Reiniciar índice seleccionado cuando cambie la búsqueda
    useEffect(() => {
        setSelectedIndex(0)
    }, [searchQuery])

    // Agrupar elementos por categoría
    const groupedItems = filtered.reduce((groups, item) => {
        const category = item.category
        if (!groups[category]) {
            groups[category] = []
        }
        groups[category].push(item)
        return groups
    }, {} as Record<string, SearchItem[]>)

    // Obtener un orden plano de ítems para mapear el selectedIndex correcto
    const flatFilteredList: SearchItem[] = []
    const categoriesOrder = ['Módulos y Páginas', 'Acciones Rápidas'] as const
    categoriesOrder.forEach(category => {
        if (groupedItems[category]) {
            flatFilteredList.push(...groupedItems[category])
        }
    })

    const handleSelectOption = (item: SearchItem) => {
        if (item.path) {
            navigate(item.path)
        } else if (item.action) {
            item.action()
        }
        setIsOpen(false)
        setSearchQuery('')
    }

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 justify-between shrink-0 z-10 shadow-xs">
            
            <div className="flex items-center gap-4 flex-1">
                {/* Toggle sidebar — desktop */}
                <button
                    onClick={onToggleSidebar}
                    className="hidden lg:flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                    title={sidebarCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
                >
                    {sidebarCollapsed
                        ? <PanelLeftOpen size={20} />
                        : <PanelLeftClose size={20} />
                    }
                </button>

                {/* Menú hamburguesa — móvil */}
                <button
                    onClick={onMobileMenu}
                    className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
                >
                    <Menu size={20} />
                </button>

                {/* Buscador Interactivo Disparador */}
                <div className="w-full max-w-xs md:max-w-sm">
                    <button
                        onClick={() => setIsOpen(true)}
                        className="w-full flex items-center justify-between gap-3 px-3 py-1.5 bg-slate-50 border border-slate-200/80 hover:bg-slate-100/60 hover:border-slate-300 rounded-xl text-slate-400 hover:text-slate-500 transition-all cursor-pointer shadow-3xs outline-none"
                    >
                        <div className="flex items-center gap-2">
                            <Search size={15} className="text-slate-400" />
                            <span className="text-xs font-normal">Buscar módulos o acciones...</span>
                        </div>
                        <div className="flex items-center gap-0.5 bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[9px] text-slate-400 font-mono shadow-3xs">
                            <span>Ctrl</span>
                            <span>K</span>
                        </div>
                    </button>
                </div>
            </div>

            {/* Paleta de Comandos Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent 
                    className="max-w-lg p-0 overflow-hidden bg-white border border-gray-100 shadow-2xl rounded-2xl"
                    showCloseButton={false}
                >
                    {/* Header con input de búsqueda */}
                    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
                        <Search className="text-slate-400 shrink-0" size={18} />
                        <input
                            type="text"
                            className="flex-1 bg-transparent border-0 outline-none text-slate-800 placeholder-slate-400 text-sm"
                            placeholder="Escribe para buscar... (ej. proyectos, métricas, etc.)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                        />
                        <div className="flex items-center gap-1 bg-slate-50 border border-slate-200/80 px-1.5 py-0.5 rounded text-[10px] text-slate-400 font-mono shadow-3xs">
                            ESC
                        </div>
                    </div>

                    {/* Resultados de búsqueda */}
                    <div className="max-h-[320px] overflow-y-auto p-2 scrollbar-thin">
                        {flatFilteredList.length > 0 ? (
                            categoriesOrder.map(category => {
                                const categoryItems = groupedItems[category]
                                if (!categoryItems || categoryItems.length === 0) return null

                                return (
                                    <div key={category} className="mb-2">
                                        <h3 className="text-[10px] font-bold text-slate-400 tracking-wider uppercase px-2.5 py-1.5">
                                            {category}
                                        </h3>
                                        <div className="space-y-0.5">
                                            {categoryItems.map(item => {
                                                const Icon = item.icon
                                                const flatIndex = flatFilteredList.findIndex(i => i.id === item.id)
                                                const isSelected = flatIndex === selectedIndex

                                                return (
                                                    <button
                                                        key={item.id}
                                                        onClick={() => handleSelectOption(item)}
                                                        className={cn(
                                                            "w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-sm transition-all duration-100 cursor-pointer select-none",
                                                            isSelected 
                                                                ? "bg-slate-100/80 text-[#0d1b3e] font-medium" 
                                                                : "text-slate-600 hover:bg-slate-50/80 hover:text-slate-800"
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            <Icon 
                                                                size={16} 
                                                                className={cn(
                                                                    "shrink-0",
                                                                    isSelected ? "text-[#0d1b3e]" : "text-slate-400"
                                                                )} 
                                                            />
                                                            <span>{item.label}</span>
                                                        </div>
                                                        {isSelected && (
                                                            <div className="flex items-center gap-0.5 text-[10px] text-slate-400 bg-white border border-slate-200 px-1 py-0.5 rounded shadow-4xs font-mono animate-fade-in">
                                                                <span>Ir</span>
                                                                <span>↵</span>
                                                            </div>
                                                        )}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                                <Search className="text-slate-200 mb-2" size={28} />
                                <p className="text-xs font-semibold text-slate-600">No se encontraron resultados</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                    Intenta buscar con otros términos como "leads", "métricas" o "cerrar".
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer de navegación */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50/50 border-t border-gray-100 text-[10px] text-slate-400 shrink-0 select-none">
                        <div className="flex items-center gap-2">
                            <span className="flex items-center gap-0.5 bg-white border border-slate-200 px-1 py-0.5 rounded shadow-4xs font-mono font-bold text-[9px]">↑↓</span>
                            Navegar
                            <span className="ml-1.5 flex items-center gap-0.5 bg-white border border-slate-200 px-1 py-0.5 rounded shadow-4xs font-mono font-bold text-[9px]">Enter</span>
                            Seleccionar
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span>Atajo:</span>
                            <kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-4xs font-mono text-[9px]">Ctrl + K</kbd>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </header>
    )
}

