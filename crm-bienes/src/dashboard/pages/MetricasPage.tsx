import { useState, useEffect } from 'react'
import {
    TrendingUp,
    Users,
    DollarSign,
    Target,
    ArrowUpRight,
    ArrowDownRight,
    Trophy,
    Minus,
} from 'lucide-react'
import crmApi from '@/api/crmApi'

export const MetricasPage = () => {
    const [leads, setLeads] = useState<any[]>([])
    const [properties, setProperties] = useState<any[]>([])
    const [projects, setProjects] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadMetricsData = async () => {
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
                console.error('Error loading metrics data:', err)
                setError('No se pudieron conectar al servidor de base de datos. Asegúrate de que el backend esté ejecutándose.')
            } finally {
                setLoading(false)
            }
        }
        loadMetricsData()
    }, [])

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 text-gray-400">
                <div className="w-10 h-10 border-4 border-[#0d1b3e] border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-sm font-semibold text-gray-700">Calculando métricas en tiempo real...</p>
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

    // Helper to get property price for a lead
    const getLeadPrice = (lead: any) => {
        const prop = parsedProperties.find(p => p.titulo === lead.propiedad)
        if (prop) return prop.price
        const match = lead.presupuesto?.replace(/[^0-9]/g, '')
        if (match) {
            const parsedBudget = parseFloat(match)
            if (parsedBudget > 0) return parsedBudget
        }
        return 150000 // default fallback
    }

    // 2. Calculations
    const totalLeadsCount = leads.length
    const closedLeads = leads.filter(l => l.estado === 'Cerrado')
    const totalSales = parsedProperties.filter(p => p.estado === 'Vendido').reduce((acc, p) => acc + p.price, 0)
    const conversionRate = totalLeadsCount > 0 ? (closedLeads.length / totalLeadsCount) * 100 : 0
    const ticketPromedio = parsedProperties.filter(p => p.estado === 'Vendido').length > 0
        ? totalSales / parsedProperties.filter(p => p.estado === 'Vendido').length
        : 0

    // 3. Funnel (embudo)
    const funnelStages = [
        { etapa: 'Leads Recibidos', cantidad: totalLeadsCount, pct: 100, color: 'bg-blue-500' },
        { 
            etapa: 'Nuevos (Sin contactar)', 
            cantidad: leads.filter(l => l.estado === 'Nuevo').length, 
            pct: totalLeadsCount > 0 ? Math.round((leads.filter(l => l.estado === 'Nuevo').length / totalLeadsCount) * 100) : 0, 
            color: 'bg-indigo-500' 
        },
        { 
            etapa: 'En Seguimiento', 
            cantidad: leads.filter(l => l.estado === 'Seguimiento').length, 
            pct: totalLeadsCount > 0 ? Math.round((leads.filter(l => l.estado === 'Seguimiento').length / totalLeadsCount) * 100) : 0, 
            color: 'bg-purple-500' 
        },
        { 
            etapa: 'Ventas Cerradas', 
            cantidad: closedLeads.length, 
            pct: totalLeadsCount > 0 ? Math.round((closedLeads.length / totalLeadsCount) * 100) : 0, 
            color: 'bg-emerald-500' 
        },
        { 
            etapa: 'Leads Perdidos', 
            cantidad: leads.filter(l => l.estado === 'Perdido').length, 
            pct: totalLeadsCount > 0 ? Math.round((leads.filter(l => l.estado === 'Perdido').length / totalLeadsCount) * 100) : 0, 
            color: 'bg-red-500' 
        },
    ]

    // 4. Group by project
    const projectLeads = projects.map(proj => {
        const pLeads = leads.filter(l => l.proyecto === proj.nombre).length
        const pVentas = parsedProperties.filter(p => p.proyecto === proj.nombre && p.estado === 'Vendido').length
        return {
            proyecto: proj.nombre,
            leads: pLeads,
            ventas: pVentas,
            color: proj.color || 'from-blue-500 to-indigo-600'
        }
    }).sort((a, b) => b.leads - a.leads)

    const maxLeadsForProject = Math.max(...projectLeads.map(p => p.leads), 1)

    // 5. Performance per vendor
    const uniqueVendors = Array.from(new Set(leads.map(l => l.vendedor).filter(Boolean)))
    const vendedoresList = uniqueVendors.map(vendorName => {
        const vLeads = leads.filter(l => l.vendedor === vendorName)
        const vVentas = vLeads.filter(l => l.estado === 'Cerrado').length
        const rate = vLeads.length > 0 ? (vVentas / vLeads.length) * 100 : 0
        const avatar = vendorName.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
        
        return {
            nombre: vendorName,
            leads: vLeads.length,
            ventas: vVentas,
            tasa: parseFloat(rate.toFixed(1)),
            avatar
        }
    }).sort((a, b) => b.ventas - a.ventas || b.leads - a.leads)

    // 6. Monthly sales chart
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const last6Months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        last6Months.push({
            year: d.getFullYear(),
            monthIdx: d.getMonth(),
            label: monthNames[d.getMonth()],
            value: 0
        })
    }

    closedLeads.forEach(lead => {
        const date = new Date(lead.fecha)
        if (!isNaN(date.getTime())) {
            const y = date.getFullYear()
            const m = date.getMonth()
            const bucket = last6Months.find(b => b.year === y && b.monthIdx === m)
            if (bucket) {
                bucket.value += getLeadPrice(lead) / 1000000 // scale in millions
            }
        }
    })

    const dynamicVentasMensuales = last6Months.map(b => parseFloat(b.value.toFixed(2)))
    const dynamicMeses = last6Months.map(b => b.label)
    const maxVenta = Math.max(...dynamicVentasMensuales, 0.1)

    // Dynamic KPI cards data structure
    const kpiCards = [
        {
            titulo: 'Leads Totales',
            valor: `${totalLeadsCount}`,
            cambio: 'Sincronizado en tiempo real',
            tipo: 'neutral',
            icon: Users,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            detalle: 'Prospectos registrados en la base de datos',
        },
        {
            titulo: 'Tasa de Conversión',
            valor: `${conversionRate.toFixed(1)}%`,
            cambio: 'Leads ganados / leads totales',
            tipo: 'neutral',
            icon: Target,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            detalle: 'Porcentaje de clientes que compraron',
        },
        {
            titulo: 'Ventas Totales',
            valor: `$${totalSales.toLocaleString('en-US')}`,
            cambio: 'Propiedades vendidas acumuladas',
            tipo: 'up',
            icon: DollarSign,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            detalle: 'Ingresos por lotes vendidos en USD',
        },
        {
            titulo: 'Ticket Promedio',
            valor: `$${ticketPromedio.toLocaleString('en-US')}`,
            cambio: 'Valor promedio de venta',
            tipo: 'neutral',
            icon: TrendingUp,
            color: 'text-purple-600',
            bg: 'bg-purple-50',
            detalle: 'Precio promedio de propiedades vendidas',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Encabezado */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Métricas de Ventas</h1>
                <p className="text-sm text-gray-500 mt-0.5">Panel de rendimiento automatizado — Tiempo real</p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {kpiCards.map((kpi) => {
                    const Icon = kpi.icon
                    return (
                        <div key={kpi.titulo} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{kpi.titulo}</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{kpi.valor}</p>
                                </div>
                                <div className={`${kpi.bg} p-2.5 rounded-xl`}>
                                    <Icon size={20} className={kpi.color} />
                                </div>
                            </div>
                            <div className="flex items-center gap-1 mt-3">
                                {kpi.tipo === 'up' && <ArrowUpRight size={14} className="text-emerald-500 shrink-0" />}
                                {kpi.tipo === 'down' && <ArrowDownRight size={14} className="text-red-500 shrink-0" />}
                                {kpi.tipo === 'neutral' && <Minus size={14} className="text-gray-400 shrink-0" />}
                                <span className={`text-xs font-medium ${
                                    kpi.tipo === 'up' ? 'text-emerald-600' :
                                    kpi.tipo === 'down' ? 'text-red-500' : 'text-gray-400'
                                }`}>{kpi.cambio}</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">{kpi.detalle}</p>
                        </div>
                    )
                })}
            </div>

            {/* Gráfico de barras + Embudo */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Gráfico barras: ventas mensuales */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="text-sm font-bold text-gray-800">Ventas Mensuales</h2>
                            <p className="text-xs text-gray-400 mt-0.5">En millones de dólares USD (Últimos 6 meses)</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                            <TrendingUp size={13} />
                            Activo
                        </div>
                    </div>
                    <div className="flex items-end gap-3 h-40">
                        {dynamicVentasMensuales.map((val, i) => {
                            const pct = (val / maxVenta) * 100
                            const esMesActual = i === dynamicVentasMensuales.length - 1
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                                    <span className={`text-[10px] font-bold transition-opacity ${esMesActual ? 'text-emerald-600 opacity-100' : 'text-gray-400 opacity-0 group-hover:opacity-100'}`}>
                                        ${val}M
                                    </span>
                                    <div className="w-full flex items-end" style={{ height: '110px' }}>
                                        <div
                                            className={`w-full rounded-t-lg transition-all ${esMesActual ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-gradient-to-t from-blue-950 to-blue-700 group-hover:from-blue-800 group-hover:to-blue-600'}`}
                                            style={{ height: `${pct}%` }}
                                        />
                                    </div>
                                    <span className={`text-[11px] font-semibold ${esMesActual ? 'text-emerald-600' : 'text-gray-400'}`}>{dynamicMeses[i]}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Embudo de ventas */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-5">
                        <Target size={18} className="text-blue-600" />
                        <div>
                            <h2 className="text-sm font-bold text-gray-800">Embudo de Ventas</h2>
                            <p className="text-xs text-gray-400">Conversión por etapa de lead</p>
                        </div>
                    </div>
                    <div className="space-y-2.5">
                        {funnelStages.map((e) => (
                            <div key={e.etapa}>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-medium text-gray-600">{e.etapa}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-gray-800">{e.cantidad}</span>
                                        <span className="text-[10px] text-gray-400 w-8 text-right">{e.pct}%</span>
                                    </div>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${e.color} rounded-full transition-all`}
                                        style={{ width: `${e.pct}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Top proyectos + Top vendedores */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Top proyectos por leads */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Trophy size={18} className="text-amber-500" />
                        <h2 className="text-sm font-bold text-gray-800">Rendimiento por Proyecto</h2>
                    </div>
                    <div className="space-y-3">
                        {projectLeads.length === 0 ? (
                            <p className="text-xs text-gray-400 text-center py-10">No hay proyectos registrados</p>
                        ) : (
                            projectLeads.map((p, idx) => (
                                <div key={p.proyecto} className="flex items-center gap-3">
                                    <span className={`text-xs font-bold w-5 text-center ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-orange-400' : 'text-gray-300'}`}>
                                        #{idx + 1}
                                    </span>
                                    <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${p.color} flex items-center justify-center shrink-0`}>
                                        <span className="text-[10px] font-bold text-white">{p.proyecto.slice(0, 2).toUpperCase()}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className="text-xs font-semibold text-gray-800 truncate">{p.proyecto}</p>
                                            <span className="text-xs text-gray-500 shrink-0 ml-2">{p.leads} leads · {p.ventas} ventas</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full bg-gradient-to-r ${p.color} rounded-full`}
                                                style={{ width: `${(p.leads / maxLeadsForProject) * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Rendimiento por vendedor */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Users size={18} className="text-blue-500" />
                        <h2 className="text-sm font-bold text-gray-800">Rendimiento por Vendedor</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left pb-2.5 text-gray-400 font-semibold uppercase tracking-wider">Vendedor</th>
                                    <th className="text-center pb-2.5 text-gray-400 font-semibold uppercase tracking-wider">Leads</th>
                                    <th className="text-center pb-2.5 text-gray-400 font-semibold uppercase tracking-wider">Ventas</th>
                                    <th className="text-left pb-2.5 text-gray-400 font-semibold uppercase tracking-wider">Conv.</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {vendedoresList.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-10 text-center text-gray-400 text-xs">No hay datos de vendedores</td>
                                    </tr>
                                ) : (
                                    vendedoresList.map((v, idx) => (
                                        <tr key={v.nombre} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-3">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center shrink-0">
                                                        <span className="text-[9px] font-bold text-amber-400">{v.avatar}</span>
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-800">{v.nombre}</p>
                                                        {idx === 0 && <span className="text-[9px] text-amber-600 font-bold">⭐ Top vendedor</span>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 text-center font-semibold text-gray-700">{v.leads}</td>
                                            <td className="py-3 text-center font-bold text-emerald-600">{v.ventas}</td>
                                            <td className="py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-blue-950 to-blue-700 rounded-full"
                                                            style={{ width: `${(v.tasa / 100) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="font-semibold text-gray-600">{v.tasa}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MetricasPage

