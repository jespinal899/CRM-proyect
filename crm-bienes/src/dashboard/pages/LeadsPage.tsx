import { useEffect, useState } from 'react'
import crmApi from '@/api/crmApi'
import {
    Users,
    Search,
    Plus,
    Phone,
    Mail,
    Building2,
    ChevronDown,
    Eye,
    Calendar,
    MessageSquare,
    Lock,
    X,
    UserPlus,
    Globe,
    FileText,
    CheckCircle2,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import type { Lead, EstadoLead } from '../data/leads.types'
import { estadoConfig, vendedores } from '../data/leads.types'
import { LeadDetailPanel } from '../components/LeadDetailPanel'

// ─── Opciones para el formulario ──────────────────────────────────────────────


const fuentesDisponibles = [
    'Facebook Ads',
    'Google Ads',
    'Referido',
    'Portal Inmobiliario',
    'Evento',
    'Sitio Web',
    'WhatsApp',
    'Otro',
]

// ─── Modal de Nuevo Lead ──────────────────────────────────────────────────────

interface NuevoLeadModalProps {
    onClose: () => void
    onSave: (lead: any) => Promise<void>
}

const NuevoLeadModal = ({ onClose, onSave }: NuevoLeadModalProps) => {
    const [form, setForm] = useState({
        nombre: '',
        email: '',
        telefono: '',
        proyecto: '',
        propiedad: '',
        vendedor: vendedores[0],
        fuente: fuentesDisponibles[0],
        presupuesto: '',
        notas: '',
    })
    const [dynamicProjects, setDynamicProjects] = useState<string[]>([])
    const [allProperties, setAllProperties] = useState<any[]>([])
    const [filteredProperties, setFilteredProperties] = useState<any[]>([])
    const [loadingData, setLoadingData] = useState(true)
    const [saved, setSaved] = useState(false)

    const isValid = form.nombre.trim() && form.email.trim() && form.telefono.trim() && form.proyecto

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const loadFormData = async () => {
            try {
                // Fetch projects
                const projectsRes = await crmApi.get<any[]>('/projects')
                const projectNames = projectsRes.data.map(p => p.nombre)
                setDynamicProjects(projectNames)

                // Fetch properties (products)
                const productsRes = await crmApi.get<any>('/products?limit=100')
                const rawProducts = productsRes.data.products || (Array.isArray(productsRes.data) ? productsRes.data : [])
                
                // Map raw products
                const propertiesList = rawProducts.map((prod: any) => {
                    let pName = 'General'
                    let pEstado = 'Disponible'
                    try {
                        if (prod.description && prod.description.startsWith('{')) {
                            const parsed = JSON.parse(prod.description)
                            pName = parsed.proyecto || 'General'
                            pEstado = parsed.estado || 'Disponible'
                        }
                    } catch (e) {
                        pName = prod.tags?.[0] || 'General'
                    }
                    return {
                        id: prod.id,
                        titulo: prod.title,
                        proyecto: pName,
                        estado: pEstado
                    }
                })
                setAllProperties(propertiesList)

                // Set initial form project
                const initialProject = projectNames[0] || ''
                setForm(f => ({
                    ...f,
                    proyecto: initialProject,
                }))
            } catch (err) {
                console.error('Error loading projects/properties for lead modal:', err)
            } finally {
                setLoadingData(false)
            }
        }
        loadFormData()
    }, [])

    useEffect(() => {
        if (!form.proyecto) {
            setFilteredProperties([])
            return
        }
        const projectProps = allProperties.filter(p => p.proyecto === form.proyecto)
        setFilteredProperties(projectProps)
        setForm(f => ({
            ...f,
            propiedad: ''
        }))
    }, [form.proyecto, allProperties])

    const handleSubmit = async () => {
        if (!isValid) return
        setSaving(true)
        setError(null)
        try {
            const payload = {
                nombre: form.nombre.trim(),
                email: form.email.trim().toLowerCase(),
                telefono: form.telefono.trim(),
                proyecto: form.proyecto,
                propiedad: form.propiedad || undefined,
                vendedor: form.vendedor,
                fuente: form.fuente,
                presupuesto: form.presupuesto.trim() || 'Sin definir',
                notas: form.notas.trim() || undefined,
            }
            await onSave(payload)
            setSaved(true)
            setTimeout(() => onClose(), 1200)
        } catch (err) {
            console.error(err)
            setError('Error al registrar el lead. Intente nuevamente.')
        } finally {
            setSaving(false)
        }
    }

    const update = (field: string, value: string) =>
        setForm(f => ({ ...f, [field]: value }))

    return (
        <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">

                    {/* Estado de éxito */}
                    {saved ? (
                        <div className="flex flex-col items-center justify-center py-20 px-8 gap-4">
                            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center animate-in zoom-in duration-300">
                                <CheckCircle2 size={32} className="text-emerald-600" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">¡Lead registrado!</h2>
                            <p className="text-sm text-gray-500 text-center">
                                <span className="font-semibold text-gray-700">{form.nombre}</span> ha sido agregado como lead nuevo
                                en <span className="font-semibold text-gray-700">{form.proyecto}</span>.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center">
                                        <UserPlus size={20} className="text-amber-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Nuevo Lead</h2>
                                        <p className="text-xs text-gray-400 mt-0.5">Registra un prospecto en el sistema</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Formulario */}
                            <div className="p-6 space-y-5">

                                {/* Datos de contacto */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <Mail size={12} />
                                        Datos de contacto
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="sm:col-span-2">
                                            <label className="text-xs font-semibold text-gray-500">Nombre completo *</label>
                                            <input
                                                type="text"
                                                placeholder="ej. Juan García Pérez"
                                                value={form.nombre}
                                                onChange={e => update('nombre', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 focus:border-blue-950/30"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Email *</label>
                                            <input
                                                type="email"
                                                placeholder="correo@ejemplo.com"
                                                value={form.email}
                                                onChange={e => update('email', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 focus:border-blue-950/30"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Teléfono *</label>
                                            <input
                                                type="tel"
                                                placeholder="33-1234-5678"
                                                value={form.telefono}
                                                onChange={e => update('telefono', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 focus:border-blue-950/30"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Asignación */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <Building2 size={12} />
                                        Asignación
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Proyecto de interés *</label>
                                            <div className="relative mt-1">
                                                <select
                                                    value={form.proyecto}
                                                    onChange={e => update('proyecto', e.target.value)}
                                                    className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                                >
                                                    {loadingData ? (
                                                        <option value="">Cargando proyectos...</option>
                                                    ) : (
                                                        dynamicProjects.map(p => <option key={p} value={p}>{p}</option>)
                                                    )}
                                                </select>
                                                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Propiedad de interés</label>
                                            <div className="relative mt-1">
                                                <select
                                                    value={form.propiedad}
                                                    onChange={e => update('propiedad', e.target.value)}
                                                    className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                                >
                                                    <option value="">Selecciona propiedad (opcional)</option>
                                                    {filteredProperties.map(p => (
                                                        <option key={p.id} value={p.titulo}>
                                                            {p.titulo} ({p.estado})
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Vendedor asignado</label>
                                            <div className="relative mt-1">
                                                <select
                                                    value={form.vendedor}
                                                    onChange={e => update('vendedor', e.target.value)}
                                                    className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                                >
                                                    {vendedores.map(v => <option key={v}>{v}</option>)}
                                                </select>
                                                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Contexto */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <Globe size={12} />
                                        Contexto
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Fuente del lead</label>
                                            <div className="relative mt-1">
                                                <select
                                                    value={form.fuente}
                                                    onChange={e => update('fuente', e.target.value)}
                                                    className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                                >
                                                    {fuentesDisponibles.map(f => <option key={f}>{f}</option>)}
                                                </select>
                                                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Presupuesto estimado</label>
                                            <input
                                                type="text"
                                                placeholder="ej. $3,000,000 - $4,000,000"
                                                value={form.presupuesto}
                                                onChange={e => update('presupuesto', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 focus:border-blue-950/30"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Notas */}
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
                                        <FileText size={12} className="text-gray-400" />
                                        Notas adicionales
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Contexto, intereses específicos, datos relevantes del prospecto..."
                                        value={form.notas}
                                        onChange={e => update('notas', e.target.value)}
                                        className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 resize-none"
                                    />
                                </div>

                                {/* Acciones */}
                                <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                                    {error && (
                                        <p className="text-xs text-red-500 text-right font-medium">{error}</p>
                                    )}
                                    <div className="flex justify-end gap-3">
                                        <button 
                                            onClick={onClose} 
                                            disabled={saving}
                                            className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleSubmit}
                                            disabled={!isValid || saving}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                                        >
                                            {saving ? 'Guardando...' : (
                                                <>
                                                    <Plus size={15} />
                                                    Registrar Lead
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    )
}


const estados: (EstadoLead | 'Todos')[] = ['Todos', 'Nuevo', 'Seguimiento', 'Cerrado', 'Perdido']

export const LeadsPage = () => {
    const { can } = useAuth()
    const canCreateLead = can('leads.create')

    // ── Estado de la página ───────────────────────────────────────────────────
    const [leads, setLeads] = useState<Lead[]>([])
    const [loading, setLoading] = useState(true)
    const [busqueda, setBusqueda] = useState('')
    const [filtroEstado, setFiltroEstado] = useState<EstadoLead | 'Todos'>('Todos')
    const [leadSeleccionado, setLeadSeleccionado] = useState<Lead | null>(null)
    const [showNuevoLead, setShowNuevoLead] = useState(false)

    // ── Cargar leads ─────────────────────────────────────────────────────────
    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const { data } = await crmApi.get<Lead[]>('/leads')
                setLeads(data)
            } catch (error) {
                console.error('Error fetching leads:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchLeads()
    }, [])

    // ── Filtrado ──────────────────────────────────────────────────────────────
    const leadsFiltrados = leads.filter((l) => {
        const texto = busqueda.toLowerCase()
        const coincideBusqueda =
            l.nombre.toLowerCase().includes(texto) ||
            l.email.toLowerCase().includes(texto) ||
            l.proyecto.toLowerCase().includes(texto) ||
            l.vendedor.toLowerCase().includes(texto)
        const coincideEstado = filtroEstado === 'Todos' || l.estado === filtroEstado
        return coincideBusqueda && coincideEstado
    })

    // ── Conteos ───────────────────────────────────────────────────────────────
    const conteo = {
        Nuevo:       leads.filter(l => l.estado === 'Nuevo').length,
        Seguimiento: leads.filter(l => l.estado === 'Seguimiento').length,
        Cerrado:     leads.filter(l => l.estado === 'Cerrado').length,
        Perdido:     leads.filter(l => l.estado === 'Perdido').length,
    }

    // ── Actualizar lead desde el panel ────────────────────────────────────────
    const handleUpdateLead = (updatedLead: Lead) => {
        setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l))
        setLeadSeleccionado(updatedLead)
    }

    // ── Agregar nuevo lead ────────────────────────────────────────────────────
    const handleNuevoLead = async (nuevoLeadData: any) => {
        const { data } = await crmApi.post<Lead>('/leads', nuevoLeadData)
        setLeads(prev => [data, ...prev])
    }

    return (
        <div className="space-y-6">

            {/* ── Encabezado ──────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {leads.length} leads en total · {conteo.Nuevo} nuevos sin atender
                    </p>
                </div>
                {canCreateLead ? (
                    <button
                        onClick={() => setShowNuevoLead(true)}
                        className="inline-flex items-center gap-2 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                    >
                        <Plus size={16} />
                        Nuevo Lead
                    </button>
                ) : (
                    <div className="inline-flex items-center gap-2 bg-gray-100 text-gray-400 text-sm font-medium px-4 py-2.5 rounded-xl border border-gray-200">
                        <Lock size={14} />
                        Solo lectura
                    </div>
                )}
            </div>

            {/* ── Resumen por estado (cards clickeables) ──────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(Object.entries(conteo) as [EstadoLead, number][]).map(([estado, total]) => {
                    const cfg = estadoConfig[estado]
                    return (
                        <button
                            key={estado}
                            onClick={() => setFiltroEstado(filtroEstado === estado ? 'Todos' : estado)}
                            className={`bg-white rounded-2xl border p-4 text-left hover:shadow-md transition-all ${
                                filtroEstado === estado
                                    ? 'border-blue-950 ring-2 ring-blue-950/10'
                                    : 'border-gray-100 shadow-sm'
                            }`}
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                                <span className="text-xs font-medium text-gray-500">{estado}</span>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{total}</p>
                        </button>
                    )
                })}
            </div>

            {/* ── Filtros y búsqueda ───────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <div className="relative flex-1">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por nombre, email, proyecto o vendedor..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-medium whitespace-nowrap">Filtrar por:</span>
                    <div className="relative">
                        <select
                            value={filtroEstado}
                            onChange={(e) => setFiltroEstado(e.target.value as EstadoLead | 'Todos')}
                            className="appearance-none pl-3 pr-8 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                        >
                            {estados.map((e) => (
                                <option key={e} value={e}>{e === 'Todos' ? 'Todos los estados' : e}</option>
                            ))}
                        </select>
                        <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                </div>
                <p className="text-xs text-gray-400 whitespace-nowrap">
                    {leadsFiltrados.length} resultado{leadsFiltrados.length !== 1 ? 's' : ''}
                </p>
            </div>

            {/* ── Tabla de leads ───────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/70">
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Lead</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contacto</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Proyecto</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Vendedor</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden xl:table-cell">Fuente</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Registro</th>
                                <th className="px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center hidden sm:table-cell">Historial</th>
                                <th className="px-5 py-3.5" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={9} className="py-16 text-center">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-blue-950 animate-spin" />
                                            <p className="text-xs text-gray-500 font-medium">Cargando prospectos...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : leadsFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan={9} className="py-16 text-center">
                                        <div className="flex flex-col items-center gap-2 text-gray-400">
                                            <Users size={36} className="opacity-30" />
                                            <p className="text-sm">No se encontraron leads</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                leadsFiltrados.map((lead) => {
                                    const cfg = estadoConfig[lead.estado]
                                    const iniciales = lead.nombre.split(' ').map(n => n[0]).slice(0, 2).join('')
                                    const numInteracciones = lead.interacciones?.length || 0
                                    const isSelected = leadSeleccionado?.id === lead.id

                                    return (
                                        <tr
                                            key={lead.id}
                                            className={`hover:bg-gray-50/60 transition-colors group cursor-pointer ${isSelected ? 'bg-blue-50/40' : ''}`}
                                            onClick={() => setLeadSeleccionado(lead)}
                                        >
                                            {/* Lead */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center shrink-0">
                                                        <span className="text-[11px] font-bold text-amber-400">{iniciales}</span>
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{lead.nombre}</p>
                                                        <p className="text-[11px] text-gray-400">{lead.presupuesto}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Contacto */}
                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Mail size={11} className="text-gray-400" />
                                                        {lead.email}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Phone size={11} className="text-gray-400" />
                                                        {lead.telefono}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Proyecto */}
                                            <td className="px-5 py-4 hidden md:table-cell">
                                                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                                    <Building2 size={12} className="text-gray-400 shrink-0" />
                                                    <span>
                                                        {lead.proyecto}
                                                        {lead.propiedad && (
                                                            <span className="text-gray-400 font-normal"> · {lead.propiedad}</span>
                                                        )}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Vendedor */}
                                            <td className="px-5 py-4 hidden lg:table-cell">
                                                <span className="text-xs text-gray-600">{lead.vendedor}</span>
                                            </td>

                                            {/* Fuente */}
                                            <td className="px-5 py-4 hidden xl:table-cell">
                                                <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">{lead.fuente}</span>
                                            </td>

                                            {/* Estado */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.className}`}>
                                                        {lead.estado}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Fecha */}
                                            <td className="px-5 py-4 hidden lg:table-cell">
                                                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                                    <Calendar size={11} />
                                                    {new Date(lead.fecha).toLocaleDateString('es-HN', { day: '2-digit', month: 'short' })}
                                                </div>
                                            </td>

                                            {/* Historial */}
                                            <td className="px-5 py-4 hidden sm:table-cell">
                                                <div className="flex justify-center">
                                                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                                        numInteracciones > 0
                                                            ? 'bg-blue-50 text-blue-600'
                                                            : 'bg-gray-100 text-gray-400'
                                                    }`}>
                                                        <MessageSquare size={11} />
                                                        {numInteracciones}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Acción */}
                                            <td className="px-5 py-4">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setLeadSeleccionado(lead) }}
                                                    className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Ver historial"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Panel de detalle del lead ────────────────────────────────── */}
            {leadSeleccionado && (
                <LeadDetailPanel
                    lead={leadSeleccionado}
                    onClose={() => setLeadSeleccionado(null)}
                    onUpdateLead={handleUpdateLead}
                />
            )}

            {/* ── Modal de nuevo lead ──────────────────────────────────────── */}
            {showNuevoLead && canCreateLead && (
                <NuevoLeadModal
                    onClose={() => setShowNuevoLead(false)}
                    onSave={handleNuevoLead}
                />
            )}
        </div>
    )
}

export default LeadsPage
