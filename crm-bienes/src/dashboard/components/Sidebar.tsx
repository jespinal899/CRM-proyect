import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/custom/Logo'
import {
    LayoutDashboard,
    Megaphone,
    FolderOpen,
    Building2,
    Users,
    TrendingUp,
    ChevronDown,
    ChevronRight,
    X,
    Settings,
    LogOut,
    ImagePlay,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface SidebarProps {
    collapsed: boolean
    mobileOpen: boolean
    onMobileClose: () => void
}

interface NavChild {
    label: string
    icon: React.ElementType
    path: string
}

interface NavItem {
    label: string
    icon: React.ElementType
    path?: string
    children?: NavChild[]
}

const navItems: NavItem[] = [
    {
        label: 'Inicio',
        icon: LayoutDashboard,
        path: '/dashboard/inicio',
    },
    {
        label: 'Marketing',
        icon: Megaphone,
        children: [
            { label: 'Proyectos', icon: FolderOpen, path: '/dashboard/marketing/proyectos' },
            { label: 'Propiedades', icon: Building2, path: '/dashboard/marketing/propiedades' },
            { label: 'Artes', icon: ImagePlay, path: '/dashboard/marketing/artes' },
        ],
    },
    {
        label: 'Ventas',
        icon: TrendingUp,
        children: [
            { label: 'Leads', icon: Users, path: '/dashboard/ventas/leads' },
            { label: 'Métricas', icon: TrendingUp, path: '/dashboard/ventas/metricas' },
        ],
    },
]

export const Sidebar = ({ collapsed, mobileOpen, onMobileClose }: SidebarProps) => {
    const location = useLocation()
    const navigate = useNavigate()
    const { user, logout } = useAuth()

    const itemsToShow: NavItem[] = user?.rol === 'admin'
        ? [
            ...navItems,
            {
                label: 'Administración',
                icon: Settings,
                children: [
                    { label: 'Usuarios', icon: Users, path: '/dashboard/usuarios' }
                ]
            }
          ]
        : navItems;

    // Determinar qué grupos deben estar expandidos según la URL actual
    const getInitialExpanded = () => {
        const expanded: string[] = []
        itemsToShow.forEach(item => {
            if (item.children?.some(child => location.pathname.startsWith(child.path))) {
                expanded.push(item.label)
            }
        })
        return expanded.length > 0 ? expanded : ['Marketing']
    }

    // Usar estado local para acordeón, pero inicializado por URL
    const [expandedGroups, setExpandedGroups] = useState<string[]>(getInitialExpanded())

    const toggleGroup = (label: string) => {
        setExpandedGroups(prev =>
            prev.includes(label) ? prev.filter(g => g !== label) : [...prev, label]
        )
    }

    const isChildActive = (child: NavChild) => location.pathname === child.path

    const isParentActive = (item: NavItem) =>
        item.children?.some(child => location.pathname.startsWith(child.path)) ?? false

    return (
        <aside
            className={cn(
                'flex flex-col bg-[#0d1b3e] text-white transition-all duration-300 ease-in-out z-30',
                collapsed ? 'w-[72px]' : 'w-64',
                'fixed lg:relative inset-y-0 left-0',
                mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
                'h-full'
            )}
        >
            {/* Header con logo */}
            <div className={cn(
                'flex items-center border-b border-white/10 shrink-0',
                collapsed ? 'justify-center p-4' : 'justify-between px-4 py-3'
            )}>
                {collapsed ? (
                    <Logo size="sm" className="brightness-0 invert" />
                ) : (
                    <>
                        <div className="flex items-center gap-3">
                            <Logo size="sm" className="brightness-0 invert" />
                            <div>
                                <p className="text-sm font-bold tracking-widest text-amber-400 uppercase leading-tight">
                                    Aura Group
                                </p>
                                <p className="text-[10px] text-white/50 tracking-wider uppercase">
                                    Inmobiliaria & Capital
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onMobileClose}
                            className="lg:hidden p-1 rounded-md hover:bg-white/10 text-white/60 hover:text-white"
                        >
                            <X size={18} />
                        </button>
                    </>
                )}
            </div>

            {/* Separador dorado */}
            <div className="h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent mx-4" />

            {/* Navegación */}
            <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
                {itemsToShow.map((item) => {
                    const Icon = item.icon
                    const hasChildren = !!item.children
                    const isExpanded = expandedGroups.includes(item.label)
                    const isActive = item.path ? location.pathname === item.path : isParentActive(item)

                    // Item con link directo
                    if (!hasChildren && item.path) {
                        return (
                            <Link
                                key={item.label}
                                to={item.path}
                                onClick={onMobileClose}
                                className={cn(
                                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                                    isActive
                                        ? 'bg-amber-500/20 text-amber-400 shadow-inner'
                                        : 'text-white/70 hover:bg-white/10 hover:text-white',
                                    collapsed && 'justify-center px-2'
                                )}
                                title={collapsed ? item.label : undefined}
                            >
                                <Icon
                                    size={19}
                                    className={cn(
                                        'shrink-0 transition-colors',
                                        isActive ? 'text-amber-400' : 'text-white/60 group-hover:text-white'
                                    )}
                                />
                                {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
                            </Link>
                        )
                    }

                    // Item con submenú
                    return (
                        <div key={item.label}>
                            <button
                                onClick={() => toggleGroup(item.label)}
                                className={cn(
                                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                                    isActive
                                        ? 'bg-amber-500/10 text-amber-300'
                                        : 'text-white/70 hover:bg-white/10 hover:text-white',
                                    collapsed && 'justify-center px-2'
                                )}
                                title={collapsed ? item.label : undefined}
                            >
                                <Icon
                                    size={19}
                                    className={cn(
                                        'shrink-0 transition-colors',
                                        isActive ? 'text-amber-400' : 'text-white/60 group-hover:text-white'
                                    )}
                                />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 text-left">{item.label}</span>
                                        <span className="text-white/40">
                                            {isExpanded
                                                ? <ChevronDown size={15} />
                                                : <ChevronRight size={15} />
                                            }
                                        </span>
                                    </>
                                )}
                            </button>

                            {/* Submenú */}
                            {hasChildren && isExpanded && !collapsed && (
                                <div className="ml-4 mt-1 space-y-1 border-l border-white/10 pl-3">
                                    {item.children!.map((child) => {
                                        const ChildIcon = child.icon
                                        const active = isChildActive(child)
                                        return (
                                            <Link
                                                key={child.label}
                                                to={child.path}
                                                onClick={onMobileClose}
                                                className={cn(
                                                    'w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm transition-all duration-150 group',
                                                    active
                                                        ? 'bg-amber-500/20 text-amber-400'
                                                        : 'text-white/50 hover:bg-white/10 hover:text-white/90'
                                                )}
                                            >
                                                <ChildIcon
                                                    size={15}
                                                    className={cn(
                                                        'shrink-0',
                                                        active ? 'text-amber-400' : ''
                                                    )}
                                                />
                                                <span>{child.label}</span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    )
                })}
            </nav>

            {/* Footer del sidebar con DropdownMenu */}
            <div className="border-t border-white/10 p-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className={cn(
                            "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/10 transition-all duration-200 text-left outline-none cursor-pointer",
                            collapsed ? "justify-center px-0" : ""
                        )}>
                            <Avatar size={collapsed ? "default" : "lg"} className="bg-amber-400/20 border border-amber-400/30 text-amber-400 font-bold shrink-0">
                                <AvatarFallback className="bg-amber-400/20 text-amber-400 text-xs font-bold">
                                    {user ? (user.nombre ?? user.username).split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'US'}
                                </AvatarFallback>
                            </Avatar>
                            {!collapsed && user && (
                                <div className="min-w-0 flex-1 flex flex-col">
                                    <p className="text-xs font-semibold text-white/80 truncate leading-normal">
                                        {user.nombre}
                                    </p>
                                    <p className="text-[10px] text-white/40 capitalize leading-none mt-0.5">
                                        {user.rol}
                                    </p>
                                </div>
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    
                    <DropdownMenuContent 
                        side="right" 
                        align="end" 
                        sideOffset={12} 
                        className="w-56 bg-[#13234d] border border-white/10 text-white shadow-xl rounded-xl p-1.5"
                    >
                        {user && (
                            <>
                                <DropdownMenuLabel className="px-2.5 py-2">
                                    <p className="text-xs font-semibold text-white/90 truncate">{user.nombre}</p>
                                    <p className="text-[10px] text-white/40 truncate">{user.email ?? user.username}</p>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-white/10" />
                            </>
                        )}
                        <DropdownMenuItem className="flex items-center gap-2 px-2.5 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white rounded-lg cursor-pointer transition-all">
                            <Settings size={16} className="shrink-0 text-white/60" />
                            <span>Configuración</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem 
                            onClick={() => { logout(); navigate('/login') }}
                            className="flex items-center gap-2 px-2.5 py-2 text-sm text-red-400/80 hover:bg-red-500/10 hover:text-red-400 rounded-lg cursor-pointer transition-all"
                        >
                            <LogOut size={16} className="shrink-0" />
                            <span>Cerrar sesión</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </aside>
    )
}
