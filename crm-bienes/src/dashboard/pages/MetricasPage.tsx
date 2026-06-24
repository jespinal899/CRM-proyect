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

interface KpiMetrica {
    titulo: string
    valor: string
    cambio: string
    tipo: 'up' | 'down' | 'neutral'
    icon: React.ElementType
    color: string
    bg: string
    detalle: string
}

const kpis: KpiMetrica[] = [
    {
        titulo: 'Leads Totales (Mes)',
        valor: '127',
        cambio: '+18% vs mes anterior',
        tipo: 'up',
        icon: Users,
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        detalle: 'Prospectos captados en junio 2025',
    },
    {
        titulo: 'Tasa de Conversión',
        valor: '12.4%',
        cambio: '-1.2% vs mes anterior',
        tipo: 'down',
        icon: Target,
        color: 'text-amber-600',
        bg: 'bg-amber-50',
        detalle: 'Leads que cerraron una venta',
    },
    {
        titulo: 'Ventas del Mes',
        valor: '$2,430,000',
        cambio: '+31% vs mes anterior',
        tipo: 'up',
        icon: DollarSign,
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        detalle: 'Valor total de cierres en junio 2025',
    },
    {
        titulo: 'Ticket Promedio',
        valor: '$185,000',
        cambio: 'Sin cambios significativos',
        tipo: 'neutral',
        icon: TrendingUp,
        color: 'text-purple-600',
        bg: 'bg-purple-50',
        detalle: 'Precio promedio por propiedad vendida',
    },
]

const embudo = [
    { etapa: 'Leads Recibidos', cantidad: 127, pct: 100, color: 'bg-blue-500' },
    { etapa: 'Primer Contacto', cantidad: 98, pct: 77, color: 'bg-indigo-500' },
    { etapa: 'Visita Agendada', cantidad: 54, pct: 43, color: 'bg-purple-500' },
    { etapa: 'Propuesta Enviada', cantidad: 31, pct: 24, color: 'bg-amber-500' },
    { etapa: 'Negociación', cantidad: 22, pct: 17, color: 'bg-orange-500' },
    { etapa: 'Venta Cerrada', cantidad: 16, pct: 13, color: 'bg-emerald-500' },
]

const proyectoLeads = [
    { proyecto: 'Torre Esmeralda', leads: 42, ventas: 6, color: 'from-emerald-500 to-teal-600' },
    { proyecto: 'Proyecto Arboleda', leads: 28, ventas: 4, color: 'from-green-500 to-lime-600' },
    { proyecto: 'Proyecto Mirador', leads: 22, ventas: 2, color: 'from-blue-500 to-indigo-600' },
    { proyecto: 'Plaza Montero', leads: 18, ventas: 3, color: 'from-purple-500 to-violet-600' },
    { proyecto: 'Bosque Alto', leads: 17, ventas: 1, color: 'from-rose-500 to-pink-600' },
]

const vendedores = [
    { nombre: 'Carlos Méndez', leads: 34, ventas: 7, tasa: 20.6, avatar: 'CM' },
    { nombre: 'Ana Rodríguez', leads: 29, ventas: 5, tasa: 17.2, avatar: 'AR' },
    { nombre: 'Luis Torres', leads: 22, ventas: 4, tasa: 18.2, avatar: 'LT' },
    { nombre: 'María López', leads: 18, ventas: 3, tasa: 16.7, avatar: 'ML' },
    { nombre: 'Pedro Sánchez', leads: 14, ventas: 1, tasa: 7.1, avatar: 'PS' },
]

const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
const ventas_mensuales = [0.8, 1.2, 1.0, 1.8, 1.5, 2.43]
const maxVenta = Math.max(...ventas_mensuales)

export const MetricasPage = () => {
    return (
        <div className="space-y-6">
            {/* Encabezado */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Métricas de Ventas</h1>
                <p className="text-sm text-gray-500 mt-0.5">Panel de rendimiento — Junio 2025</p>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {kpis.map((kpi) => {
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
                            <h2 className="text-sm font-bold text-gray-800">Ventas Mensuales 2025</h2>
                            <p className="text-xs text-gray-400 mt-0.5">En millones de dólares USD</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                            <TrendingUp size={13} />
                            +31% Jun
                        </div>
                    </div>
                    <div className="flex items-end gap-3 h-40">
                        {ventas_mensuales.map((val, i) => {
                            const pct = (val / maxVenta) * 100
                            const esMesActual = i === ventas_mensuales.length - 1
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
                                    <span className={`text-[11px] font-semibold ${esMesActual ? 'text-emerald-600' : 'text-gray-400'}`}>{meses[i]}</span>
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
                            <p className="text-xs text-gray-400">Conversión por etapa — Junio 2025</p>
                        </div>
                    </div>
                    <div className="space-y-2.5">
                        {embudo.map((e) => (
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
                        <h2 className="text-sm font-bold text-gray-800">Top Proyectos por Leads</h2>
                    </div>
                    <div className="space-y-3">
                        {proyectoLeads.map((p, idx) => (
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
                                            style={{ width: `${(p.leads / 42) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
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
                                {vendedores.map((v, idx) => (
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
                                                        style={{ width: `${(v.tasa / 25) * 100}%` }}
                                                    />
                                                </div>
                                                <span className="font-semibold text-gray-600">{v.tasa}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MetricasPage
