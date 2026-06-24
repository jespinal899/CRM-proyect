import {
    Building2,
    Users,
    TrendingUp,
    FolderOpen,
    ArrowUpRight,
    ArrowDownRight,
    Trophy,
    Activity,
} from 'lucide-react'

interface KpiCard {
    title: string
    value: string
    change: string
    changeType: 'up' | 'down' | 'neutral'
    icon: React.ElementType
    color: string
    bgColor: string
    description: string
}

const kpis: KpiCard[] = [
    {
        title: 'Propiedades Activas',
        value: '48',
        change: '+3 este mes',
        changeType: 'up',
        icon: Building2,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        description: 'Inmuebles disponibles en portafolio',
    },
    {
        title: 'Leads este Mes',
        value: '127',
        change: '+18% vs mes anterior',
        changeType: 'up',
        icon: Users,
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        description: 'Prospectos nuevos recibidos',
    },
    {
        title: 'Tasa de Conversión',
        value: '12.4%',
        change: '-1.2% vs mes anterior',
        changeType: 'down',
        icon: TrendingUp,
        color: 'text-amber-600',
        bgColor: 'bg-amber-50',
        description: 'Leads que cierran una venta',
    },
    {
        title: 'Proyectos Activos',
        value: '6',
        change: 'Sin cambios',
        changeType: 'neutral',
        icon: FolderOpen,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        description: 'Desarrollos con materiales activos',
    },
]

const topVendedores = [
    { nombre: 'Carlos Méndez', leads: 34, cierres: 7, avatar: 'CM' },
    { nombre: 'Ana Rodríguez', leads: 29, cierres: 5, avatar: 'AR' },
    { nombre: 'Luis Torres', leads: 22, cierres: 4, avatar: 'LT' },
    { nombre: 'María López', leads: 18, cierres: 3, avatar: 'ML' },
]

const actividadReciente = [
    { accion: 'Nuevo lead asignado', detalle: 'Carlos Méndez — Proyecto Mirador', tiempo: 'Hace 5 min', tipo: 'lead' },
    { accion: 'Venta cerrada', detalle: 'Ana Rodríguez — Depto. 4B, Torre Esmeralda', tiempo: 'Hace 1h', tipo: 'venta' },
    { accion: 'Arte subido', detalle: 'Banner Instagram — Proyecto Arboleda', tiempo: 'Hace 2h', tipo: 'marketing' },
    { accion: 'Propiedad actualizada', detalle: 'Casa 12, Fraccionamiento Montero', tiempo: 'Hace 3h', tipo: 'propiedad' },
    { accion: 'Nuevo lead asignado', detalle: 'Luis Torres — Proyecto Cumbres', tiempo: 'Hace 4h', tipo: 'lead' },
]

const tipoColor: Record<string, string> = {
    lead: 'bg-blue-500',
    venta: 'bg-emerald-500',
    marketing: 'bg-purple-500',
    propiedad: 'bg-amber-500',
}

export const DashboardHome = () => {
    return (
        <div className="space-y-6">

            {/* Encabezado de página */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Panel Principal</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                    Bienvenido de nuevo. Aquí está el resumen de hoy.
                </p>
            </div>

            {/* Tarjetas KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon
                    return (
                        <div
                            key={kpi.title}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {kpi.title}
                                    </p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{kpi.value}</p>
                                </div>
                                <div className={`${kpi.bgColor} p-2.5 rounded-xl`}>
                                    <Icon size={20} className={kpi.color} />
                                </div>
                            </div>
                            <div className="flex items-center gap-1 mt-3">
                                {kpi.changeType === 'up' && (
                                    <ArrowUpRight size={14} className="text-emerald-500 shrink-0" />
                                )}
                                {kpi.changeType === 'down' && (
                                    <ArrowDownRight size={14} className="text-red-500 shrink-0" />
                                )}
                                <span className={`text-xs font-medium ${
                                    kpi.changeType === 'up' ? 'text-emerald-600' :
                                    kpi.changeType === 'down' ? 'text-red-500' : 'text-gray-400'
                                }`}>
                                    {kpi.change}
                                </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">{kpi.description}</p>
                        </div>
                    )
                })}
            </div>

            {/* Fila inferior */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Top Vendedores */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:col-span-1">
                    <div className="flex items-center gap-2 mb-4">
                        <Trophy size={18} className="text-amber-500" />
                        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                            Top Vendedores
                        </h2>
                    </div>
                    <div className="space-y-3">
                        {topVendedores.map((v, idx) => (
                            <div key={v.nombre} className="flex items-center gap-3">
                                {/* Posición */}
                                <span className={`text-xs font-bold w-5 text-center ${
                                    idx === 0 ? 'text-amber-500' :
                                    idx === 1 ? 'text-gray-400' :
                                    idx === 2 ? 'text-orange-400' : 'text-gray-300'
                                }`}>
                                    #{idx + 1}
                                </span>
                                {/* Avatar */}
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center shrink-0">
                                    <span className="text-[10px] font-bold text-amber-400">{v.avatar}</span>
                                </div>
                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-800 truncate">{v.nombre}</p>
                                    <p className="text-xs text-gray-400">{v.leads} leads · {v.cierres} cierres</p>
                                </div>
                                {/* Barra de progreso */}
                                <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-amber-400 rounded-full"
                                        style={{ width: `${(v.cierres / 7) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actividad Reciente */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:col-span-2">
                    <div className="flex items-center gap-2 mb-4">
                        <Activity size={18} className="text-blue-500" />
                        <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                            Actividad Reciente
                        </h2>
                    </div>
                    <div className="space-y-3">
                        {actividadReciente.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                                {/* Punto de color */}
                                <div className="mt-1.5 shrink-0">
                                    <div className={`w-2 h-2 rounded-full ${tipoColor[item.tipo]}`} />
                                </div>
                                {/* Contenido */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-800">{item.accion}</p>
                                    <p className="text-xs text-gray-500 truncate">{item.detalle}</p>
                                </div>
                                {/* Tiempo */}
                                <span className="text-[11px] text-gray-400 shrink-0 whitespace-nowrap">
                                    {item.tiempo}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
