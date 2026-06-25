import { useState, useEffect } from 'react'
import {
    Building2,
    Users,
    TrendingUp,
    FolderOpen,
    ArrowUpRight,
    ArrowDownRight,
    Trophy,
    Activity,
    Minus,
} from 'lucide-react'
import crmApi from '@/api/crmApi'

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

const tipoColor: Record<string, string> = {
    lead: 'bg-blue-500',
    venta: 'bg-emerald-500',
    marketing: 'bg-purple-500',
    propiedad: 'bg-amber-500',
}

export const DashboardHome = () => {
    const [leads, setLeads] = useState<any[]>([])
    const [properties, setProperties] = useState<any[]>([])
    const [projects, setProjects] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadDashboardData = async () => {
            setLoading(true)
            setError('')
            try {
                const [leadsRes, productsRes, projectsRes] = await Promise.all([
                    crmApi.get('/leads'),
                    crmApi.get('/products?limit=100'),
                    crmApi.get('/projects')
                ])

                setLeads(leadsRes.data || [])
                setProperties(productsRes.data.products || (Array.isArray(productsRes.data) ? productsRes.data : []))
                setProjects(projectsRes.data || [])
            } catch (err: any) {
                console.error('Error loading dashboard data:', err)
                setError('No se pudo conectar al servidor de base de datos. Asegúrate de que el backend esté ejecutándose.')
            } finally {
                setLoading(false)
            }
        }
        loadDashboardData()
    }, [])

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-gray-400">
                <div className="w-10 h-10 border-4 border-[#0d1b3e] border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-sm font-semibold text-gray-700">Cargando panel de control...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-red-700 text-center max-w-lg mx-auto mt-20">
                <p className="font-semibold text-sm">{error}</p>
                <button 
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 bg-[#0d1b3e] hover:bg-blue-950 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                    Reintentar Conexión
                </button>
            </div>
        )
    }

    // 1. Parsing Properties
    const parsedProperties = properties.map(prod => {
        let estado = 'Disponible'
        let proyecto = 'General'
        try {
            if (prod.description && prod.description.startsWith('{')) {
                const parsed = JSON.parse(prod.description)
                estado = parsed.estado || 'Disponible'
                proyecto = parsed.proyecto || 'General'
            }
        } catch (e) {
            estado = prod.estado || 'Disponible'
            proyecto = prod.tags?.[0] || 'General'
        }
        return {
            ...prod,
            estado,
            proyecto
        }
    })

    // 2. Calculations
    const activePropertiesCount = parsedProperties.filter(p => p.estado !== 'Vendido').length
    const totalLeadsCount = leads.length
    const closedLeadsCount = leads.filter(l => l.estado === 'Cerrado').length
    const conversionRate = totalLeadsCount > 0 ? (closedLeadsCount / totalLeadsCount) * 100 : 0
    const projectsCount = projects.length

    // Dynamic KPIs list
    const kpis: KpiCard[] = [
        {
            title: 'Propiedades Activas',
            value: `${activePropertiesCount}`,
            change: 'Disponibles o reservadas',
            changeType: 'neutral',
            icon: Building2,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            description: 'Inmuebles disponibles en portafolio',
        },
        {
            title: 'Leads Totales',
            value: `${totalLeadsCount}`,
            change: 'Sincronizado en tiempo real',
            changeType: 'neutral',
            icon: Users,
            color: 'text-emerald-600',
            bgColor: 'bg-emerald-50',
            description: 'Prospectos nuevos recibidos',
        },
        {
            title: 'Tasa de Conversión',
            value: `${conversionRate.toFixed(1)}%`,
            change: 'Leads ganados / leads totales',
            changeType: 'neutral',
            icon: TrendingUp,
            color: 'text-amber-600',
            bgColor: 'bg-amber-50',
            description: 'Leads que cerraron una venta',
        },
        {
            title: 'Proyectos Activos',
            value: `${projectsCount}`,
            change: 'Desarrollos cargados',
            changeType: 'neutral',
            icon: FolderOpen,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            description: 'Desarrollos con materiales activos',
        },
    ]

    // 3. Top Sellers calculation
    const uniqueVendors = Array.from(new Set(leads.map(l => l.vendedor).filter(Boolean)))
    const topVendedores = uniqueVendors.map(vendorName => {
        const vLeads = leads.filter(l => l.vendedor === vendorName)
        const vVentas = vLeads.filter(l => l.estado === 'Cerrado').length
        const avatar = vendorName.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
        
        return {
            nombre: vendorName,
            leads: vLeads.length,
            cierres: vVentas,
            avatar
        }
    }).sort((a, b) => b.cierres - a.cierres || b.leads - a.leads).slice(0, 4)

    const maxCierres = Math.max(...topVendedores.map(v => v.cierres), 1)

    // 4. Recent Activity calculation
    const activities: any[] = []
    
    // Add lead registrations
    leads.forEach(lead => {
        const ts = new Date(lead.fecha).getTime()
        activities.push({
            timestamp: isNaN(ts) ? 0 : ts,
            accion: 'Nuevo lead registrado',
            detalle: `${lead.nombre} — Interesado en ${lead.proyecto}`,
            tiempo: new Date(lead.fecha).toLocaleDateString('es-HN', { day: '2-digit', month: 'short' }),
            tipo: 'lead'
        })
    })

    // Add interactions
    leads.forEach(lead => {
        if (lead.interacciones && Array.isArray(lead.interacciones)) {
            lead.interacciones.forEach((inter: any) => {
                const dateTimeStr = `${inter.fecha}T${inter.hora || '00:00'}`
                const ts = new Date(dateTimeStr).getTime()
                
                let type = 'propiedad'
                if (inter.tipo === 'llamada' || inter.tipo === 'whatsapp') type = 'lead'
                else if (inter.tipo === 'cierre' || inter.resultado === 'positivo') type = 'venta'
                else if (inter.tipo === 'email') type = 'marketing'

                activities.push({
                    timestamp: isNaN(ts) ? 0 : ts,
                    accion: inter.titulo || 'Interacción registrada',
                    detalle: `${inter.vendedor} — ${lead.nombre} (${lead.proyecto})`,
                    tiempo: new Date(inter.fecha).toLocaleDateString('es-HN', { day: '2-digit', month: 'short' }) + (inter.hora ? ` ${inter.hora}` : ''),
                    tipo: type
                })
            })
        }
    })

    // Sort by timestamp descending
    activities.sort((a, b) => b.timestamp - a.timestamp)
    const actividadReciente = activities.slice(0, 5)

    return (
        <div className="space-y-6">

            {/* Encabezado de página */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Panel Principal</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                    Bienvenido de nuevo. Aquí está el resumen en tiempo real de hoy.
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
                                {kpi.changeType === 'neutral' && (
                                    <Minus size={14} className="text-gray-400 shrink-0" />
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
                        {topVendedores.length === 0 ? (
                            <p className="text-xs text-gray-400 text-center py-10">No hay datos registrados</p>
                        ) : (
                            topVendedores.map((v, idx) => (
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
                                            style={{ width: `${(v.cierres / maxCierres) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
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
                        {actividadReciente.length === 0 ? (
                            <p className="text-xs text-gray-400 text-center py-10">Sin actividad registrada en la base de datos</p>
                        ) : (
                            actividadReciente.map((item, idx) => (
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
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
