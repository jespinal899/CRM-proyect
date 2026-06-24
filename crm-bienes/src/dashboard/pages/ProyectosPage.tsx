import { useState, useEffect } from 'react'
import {
    FolderOpen,
    Building2,
    MapPin,
    Home,
    Plus,
    Search,
    BarChart3,
    CheckCircle2,
    Clock,
    Layers,
    Lock,
    X,
    CalendarDays,
    ChevronDown,
    DollarSign,
    Eye,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import crmApi from '@/api/crmApi'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type EstadoProyecto = 'En Preventa' | 'En Construcción' | 'Entregado'

interface Proyecto {
    id: string | number
    nombre: string
    descripcion: string
    ubicacion: string
    tipo: string
    unidadesTotal: number
    unidadesDisponibles: number
    progreso: number
    estado: EstadoProyecto
    precioDesde: string
    color?: string
    imagen?: string
    inicioObra: string
    entregaEstimada: string
    amenidades?: string[]
}

// ─── Datos mock ───────────────────────────────────────────────────────────────



// ─── Config visual ────────────────────────────────────────────────────────────

const estadoBadge: Record<EstadoProyecto, { label: string; className: string; icon: React.ElementType }> = {
    'En Preventa': {
        label: 'En Preventa',
        className: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: Clock,
    },
    'En Construcción': {
        label: 'En Construcción',
        className: 'bg-amber-100 text-amber-700 border-amber-200',
        icon: Layers,
    },
    Entregado: {
        label: 'Entregado',
        className: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        icon: CheckCircle2,
    },
}

const filtros: (EstadoProyecto | 'Todos')[] = ['Todos', 'En Preventa', 'En Construcción', 'Entregado']

const tiposProyecto = ['Departamentos', 'Casas', 'Residencias', 'Townhouses', 'Comercial', 'Mixto']
// ─── Modal de Nuevo Proyecto ──────────────────────────────────────────────────

interface NuevoProyectoModalProps {
    onClose: () => void
    onSave: (proyecto: Proyecto) => void
}

const NuevoProyectoModal = ({ onClose, onSave }: NuevoProyectoModalProps) => {
    const [form, setForm] = useState({
        nombre: '',
        descripcion: '',
        ubicacion: '',
        tipo: tiposProyecto[0],
        unidadesTotal: '',
        precioDesde: '',
        estado: 'En Preventa' as EstadoProyecto,
        inicioObra: '',
        entregaEstimada: '',
        imagen: '',
    })
    const [saved, setSaved] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [uploadingImage, setUploadingImage] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)

    const isValid = form.nombre.trim() && form.ubicacion.trim() && form.unidadesTotal && form.imagen && !submitting && !uploadingImage

    const update = (field: string, value: string) =>
        setForm(f => ({ ...f, [field]: value }))

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setUploadingImage(true)
        setSubmitError(null)
        try {
            const formData = new FormData()
            formData.append('file', file)
            const { data } = await crmApi.post<{ secureUrl: string }>('/files/product', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
            update('imagen', data.secureUrl)
        } catch (err: any) {
            console.error(err)
            const message = err.response?.data?.message || 'Error al subir la imagen.'
            setSubmitError(message)
        } finally {
            setUploadingImage(false)
        }
    }

    const handleSubmit = async () => {
        if (!isValid) return
        setSubmitting(true)
        setSubmitError(null)
        try {
            const body = {
                nombre: form.nombre.trim(),
                descripcion: form.descripcion.trim() || 'Nuevo proyecto inmobiliario.',
                ubicacion: form.ubicacion.trim(),
                tipo: form.tipo,
                unidadesTotal: parseInt(form.unidadesTotal) || 1,
                precioDesde: form.precioDesde.trim() || 'Por definir',
                estado: form.estado,
                imagen: form.imagen,
                inicioObra: form.inicioObra.trim() || 'Por definir',
                entregaEstimada: form.entregaEstimada.trim() || 'Por definir',
                amenidades: [],
            }

            const { data } = await crmApi.post<Proyecto>('/projects', body)
            onSave(data)
            setSaved(true)
            setTimeout(() => onClose(), 1200)
        } catch (err: any) {
            console.error(err)
            const message = err.response?.data?.message || 'Error al guardar el proyecto en el servidor.'
            setSubmitError(message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">

                    {saved ? (
                        <div className="flex flex-col items-center justify-center py-20 px-8 gap-4">
                            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center animate-in zoom-in duration-300">
                                <CheckCircle2 size={32} className="text-emerald-600" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">¡Proyecto creado!</h2>
                            <p className="text-sm text-gray-500 text-center">
                                <span className="font-semibold text-gray-700">{form.nombre}</span> ha sido agregado al portafolio.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center">
                                        <Building2 size={20} className="text-amber-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Nuevo Proyecto</h2>
                                        <p className="text-xs text-gray-400 mt-0.5">Agrega un desarrollo al portafolio</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Form */}
                            <div className="p-6 space-y-5">

                                {/* Info principal */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <Building2 size={12} />
                                        Información del proyecto
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="sm:col-span-2">
                                            <label className="text-xs font-semibold text-gray-500">Nombre del proyecto *</label>
                                            <input
                                                type="text"
                                                placeholder="ej. Torre Esmeralda"
                                                value={form.nombre}
                                                onChange={e => update('nombre', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="text-xs font-semibold text-gray-500">Descripción</label>
                                            <textarea
                                                rows={2}
                                                placeholder="Breve descripción del proyecto..."
                                                value={form.descripcion}
                                                onChange={e => update('descripcion', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 resize-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Ubicación *</label>
                                            <input
                                                type="text"
                                                placeholder="ej. Colonia Trejo, San Pedro Sula"
                                                value={form.ubicacion}
                                                onChange={e => update('ubicacion', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Tipo de proyecto</label>
                                            <div className="relative mt-1">
                                                <select
                                                    value={form.tipo}
                                                    onChange={e => update('tipo', e.target.value)}
                                                    className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                                >
                                                    {tiposProyecto.map(t => <option key={t}>{t}</option>)}
                                                </select>
                                                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Unidades y precio */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <DollarSign size={12} />
                                        Unidades y precio
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Total de unidades *</label>
                                            <input
                                                type="number"
                                                min="1"
                                                placeholder="ej. 120"
                                                value={form.unidadesTotal}
                                                onChange={e => update('unidadesTotal', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Precio desde</label>
                                            <input
                                                type="text"
                                                placeholder="ej. $2,800,000"
                                                value={form.precioDesde}
                                                onChange={e => update('precioDesde', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Estado inicial</label>
                                            <div className="relative mt-1">
                                                <select
                                                    value={form.estado}
                                                    onChange={e => update('estado', e.target.value)}
                                                    className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                                >
                                                    {filtros.filter(f => f !== 'Todos').map(e => <option key={e}>{e}</option>)}
                                                </select>
                                                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Fechas y color */}
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                                        <CalendarDays size={12} />
                                        Fechas y presentación
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Inicio de obra</label>
                                            <input
                                                type="text"
                                                placeholder="ej. Enero 2025"
                                                value={form.inicioObra}
                                                onChange={e => update('inicioObra', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-gray-500">Entrega estimada</label>
                                            <input
                                                type="text"
                                                placeholder="ej. Dic 2027"
                                                value={form.entregaEstimada}
                                                onChange={e => update('entregaEstimada', e.target.value)}
                                                className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                            />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="text-xs font-semibold text-gray-500 block mb-1">Imagen del proyecto *</label>
                                            
                                            {form.imagen ? (
                                                <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 h-36 flex items-center justify-center group">
                                                    <img 
                                                        src={form.imagen} 
                                                        alt="Preview" 
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => update('imagen', '')}
                                                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold shadow-md transition-colors cursor-pointer"
                                                        >
                                                            Eliminar Imagen
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-950/60 bg-gray-50/50 hover:bg-gray-50 transition-all h-36 flex flex-col items-center justify-center p-4 cursor-pointer gap-2">
                                                    <input 
                                                        type="file" 
                                                        accept="image/*"
                                                        onChange={handleFileChange}
                                                        disabled={uploadingImage}
                                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                                    />
                                                    {uploadingImage ? (
                                                        <>
                                                            <svg className="animate-spin h-6 w-6 text-[#0d1b3e]" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                            </svg>
                                                            <span className="text-xs text-gray-500 font-semibold">Subiendo imagen...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                                                <Plus size={18} />
                                                            </div>
                                                            <div className="text-center">
                                                                <span className="text-xs font-semibold text-gray-700 block">Sube una foto representativa</span>
                                                                <span className="text-[10px] text-gray-400">PNG, JPG, JPEG hasta 10MB</span>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Error message */}
                                {submitError && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-semibold">
                                        {submitError}
                                    </div>
                                )}

                                {/* Acciones */}
                                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                                    <button onClick={onClose} disabled={submitting} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50">
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={!isValid || submitting}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                                    >
                                        {submitting ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                </svg>
                                                Guardando...
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={15} />
                                                Crear Proyecto
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    )
}

// ─── Panel de Detalle del Proyecto ────────────────────────────────────────────

interface ProyectoDetailPanelProps {
    proyecto: Proyecto
    onClose: () => void
}

const ProyectoDetailPanel = ({ proyecto, onClose }: ProyectoDetailPanelProps) => {
    const badge = estadoBadge[proyecto.estado]
    const BadgeIcon = badge.icon
    const pctDisponible = Math.round((proyecto.unidadesDisponibles / proyecto.unidadesTotal) * 100)
    const pctVendido = 100 - pctDisponible

    const amenidadIcono = (amenidad: string) => {
        const lower = amenidad.toLowerCase()
        if (lower.includes('alberca') || lower.includes('pool')) return '🏊'
        if (lower.includes('gimnasio') || lower.includes('gym')) return '🏋️'
        if (lower.includes('seguridad') || lower.includes('cctv')) return '🔒'
        if (lower.includes('estacionamiento') || lower.includes('cochera')) return '🅿️'
        if (lower.includes('jardín') || lower.includes('parque') || lower.includes('verde') || lower.includes('sendero') || lower.includes('bosque') || lower.includes('dog')) return '🌳'
        if (lower.includes('roof') || lower.includes('terraza') || lower.includes('mirador')) return '🌇'
        if (lower.includes('coworking') || lower.includes('salón') || lower.includes('club')) return '🏢'
        if (lower.includes('juegos')) return '🎮'
        if (lower.includes('cine')) return '🎬'
        if (lower.includes('fibra') || lower.includes('wifi')) return '📡'
        if (lower.includes('pet') || lower.includes('mascotas')) return '🐾'
        if (lower.includes('lobby')) return '🏛️'
        if (lower.includes('acceso universal')) return '♿'
        if (lower.includes('cuarto de servicio')) return '🧹'
        return '✨'
    }

    return (
        <>
            <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40" onClick={onClose} />
            <div className="fixed inset-y-0 right-0 w-full sm:w-[560px] bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">

                {/* Header con imagen / gradiente */}
                <div className="h-48 relative shrink-0 overflow-hidden flex items-end p-6 bg-slate-900">
                    {proyecto.imagen ? (
                        <img src={proyecto.imagen} alt={proyecto.nombre} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                        <div className={`absolute inset-0 bg-gradient-to-br ${proyecto.color || 'from-slate-800 to-slate-900'}`} />
                    )}
                    <div className="absolute inset-0 bg-black/45 z-0" />
                    <div className="relative z-10 w-full">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-white/20 text-white border-white/30 backdrop-blur-sm mb-3`}>
                                    <BadgeIcon size={11} />
                                    {badge.label}
                                </div>
                                <h2 className="text-white font-bold text-xl leading-tight">{proyecto.nombre}</h2>
                                <div className="flex items-center gap-1.5 mt-1.5 text-white/70 text-sm">
                                    <MapPin size={13} />
                                    <span>{proyecto.ubicacion}</span>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer">
                                <X size={20} />
                            </button>
                        </div>

                        {/* KPIs en el header */}
                        <div className="grid grid-cols-3 gap-2 mt-4">
                            {[
                                { label: 'Precio desde', value: proyecto.precioDesde },
                                { label: 'Tipo', value: proyecto.tipo },
                                { label: 'Avance', value: `${proyecto.progreso}%` },
                            ].map(kpi => (
                                <div key={kpi.label} className="bg-white/15 backdrop-blur-sm rounded-xl px-2.5 py-1.5">
                                    <p className="text-[9px] text-white/70 font-semibold uppercase tracking-wider">{kpi.label}</p>
                                    <p className="text-white font-bold text-xs mt-0.5">{kpi.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Cuerpo scrolleable */}
                <div className="flex-1 overflow-y-auto">

                    {/* Descripción */}
                    <div className="px-6 py-5 border-b border-gray-100">
                        <p className="text-sm text-gray-600 leading-relaxed">{proyecto.descripcion}</p>
                    </div>

                    {/* Avance de obra */}
                    <div className="px-6 py-5 border-b border-gray-100">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                            <Layers size={13} />
                            Avance de Obra
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold text-gray-700">Progreso general</span>
                                <span className="text-sm font-bold text-gray-900">{proyecto.progreso}%</span>
                            </div>
                            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full bg-gradient-to-r ${proyecto.color || 'from-blue-600 to-indigo-700'} rounded-full transition-all duration-500`}
                                    style={{ width: `${proyecto.progreso}%` }}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3 mt-2">
                                <div className="bg-gray-50 rounded-xl p-3">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <CalendarDays size={12} className="text-gray-400" />
                                        <span className="text-[10px] text-gray-400 uppercase font-semibold tracking-wider">Inicio de obra</span>
                                    </div>
                                    <p className="text-sm font-bold text-gray-800">{proyecto.inicioObra}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-3">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <CheckCircle2 size={12} className="text-gray-400" />
                                        <span className="text-[10px] text-gray-400 uppercase font-semibold tracking-wider">Entrega</span>
                                    </div>
                                    <p className="text-sm font-bold text-gray-800">{proyecto.entregaEstimada}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Inventario */}
                    <div className="px-6 py-5 border-b border-gray-100">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                            <Home size={13} />
                            Inventario de Unidades
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-center">
                                <p className="text-xl font-bold text-blue-700">{proyecto.unidadesTotal}</p>
                                <p className="text-[10px] text-blue-500 font-semibold mt-0.5">Total</p>
                            </div>
                            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center">
                                <p className="text-xl font-bold text-emerald-700">{proyecto.unidadesDisponibles}</p>
                                <p className="text-[10px] text-emerald-500 font-semibold mt-0.5">Disponibles</p>
                            </div>
                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-center">
                                <p className="text-xl font-bold text-amber-700">{proyecto.unidadesTotal - proyecto.unidadesDisponibles}</p>
                                <p className="text-[10px] text-amber-500 font-semibold mt-0.5">Vendidas</p>
                            </div>
                        </div>

                        {/* Barra visual de ocupación */}
                        <div className="mt-4">
                            <div className="flex justify-between text-[11px] font-semibold mb-1.5">
                                <span className="text-emerald-600">{pctDisponible}% disponible</span>
                                <span className="text-amber-600">{pctVendido}% vendido</span>
                            </div>
                            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden flex">
                                <div
                                    className="bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-l-full transition-all"
                                    style={{ width: `${pctDisponible}%` }}
                                />
                                <div
                                    className="bg-gradient-to-r from-amber-400 to-amber-500 rounded-r-full transition-all"
                                    style={{ width: `${pctVendido}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Amenidades */}
                    {proyecto.amenidades && proyecto.amenidades.length > 0 && (
                        <div className="px-6 py-5">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                                <CheckCircle2 size={13} />
                                Amenidades
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                                {proyecto.amenidades.map(amenidad => (
                                    <div key={amenidad} className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5">
                                        <span className="text-base">{amenidadIcono(amenidad)}</span>
                                        <span className="text-xs font-medium text-gray-700">{amenidad}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

// ─── Página Principal ─────────────────────────────────────────────────────────

export const ProyectosPage = () => {
    const { can } = useAuth()
    const canCreateProyecto = can('proyectos.create')
    const [proyectos, setProyectos] = useState<Proyecto[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [filtroActivo, setFiltroActivo] = useState<EstadoProyecto | 'Todos'>('Todos')
    const [busqueda, setBusqueda] = useState('')
    const [showNuevoProyecto, setShowNuevoProyecto] = useState(false)
    const [proyectoDetalle, setProyectoDetalle] = useState<Proyecto | null>(null)

    useEffect(() => {
        fetchProyectos()
    }, [])

    const fetchProyectos = async () => {
        try {
            setLoading(true)
            setError(null)
            const { data } = await crmApi.get<Proyecto[]>('/projects')
            setProyectos(data)
        } catch (err: any) {
            console.error(err)
            setError('Error al obtener los proyectos de la base de datos.')
        } finally {
            setLoading(false)
        }
    }

    const proyectosFiltrados = proyectos.filter((p) => {
        const coincideBusqueda =
            p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            p.ubicacion.toLowerCase().includes(busqueda.toLowerCase())
        const coincideFiltro = filtroActivo === 'Todos' || p.estado === filtroActivo
        return coincideBusqueda && coincideFiltro
    })

    const handleNuevoProyecto = (nuevo: Proyecto) => {
        setProyectos(prev => [nuevo, ...prev])
    }

    return (
        <div className="space-y-6">
            {/* Encabezado */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {proyectos.length} proyectos en portafolio · {proyectos.filter(p => p.estado !== 'Entregado').length} activos
                    </p>
                </div>
                {canCreateProyecto ? (
                    <button
                        onClick={() => setShowNuevoProyecto(true)}
                        className="inline-flex items-center gap-2 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                    >
                        <Plus size={16} />
                        Nuevo Proyecto
                    </button>
                ) : (
                    <div className="inline-flex items-center gap-2 bg-gray-100 text-gray-400 text-sm font-medium px-4 py-2.5 rounded-xl border border-gray-200">
                        <Lock size={14} />
                        Solo lectura
                    </div>
                )}
            </div>

            {/* Filtros y búsqueda */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar proyecto o ubicación..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 focus:border-blue-950/40"
                    />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {filtros.map((f) => (
                        <button
                            key={f}
                            onClick={() => setFiltroActivo(f)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                                filtroActivo === f
                                    ? 'bg-[#0d1b3e] text-white border-[#0d1b3e]'
                                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid de proyectos */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-2">
                    <svg className="animate-spin h-8 w-8 text-[#0d1b3e]" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <p className="text-sm font-semibold">Cargando proyectos desde PostgreSQL...</p>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl text-sm font-semibold text-center max-w-xl mx-auto shadow-xs">
                    <p>{error}</p>
                    <button 
                        onClick={fetchProyectos}
                        className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                    >
                        Reintentar
                    </button>
                </div>
            ) : proyectosFiltrados.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <FolderOpen size={48} className="mb-3 opacity-30" />
                    <p className="text-sm">No se encontraron proyectos</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {proyectosFiltrados.map((proyecto) => {
                        const badge = estadoBadge[proyecto.estado]
                        const BadgeIcon = badge.icon
                        const pctDisponible = Math.round((proyecto.unidadesDisponibles / proyecto.unidadesTotal) * 100)

                        return (
                            <div
                                key={proyecto.id}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden group"
                            >
                                {/* Header con imagen representativa / gradiente de color */}
                                <div className="h-28 relative flex items-end p-4 overflow-hidden">
                                    {proyecto.imagen ? (
                                        <img 
                                            src={proyecto.imagen} 
                                            alt={proyecto.nombre} 
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                                        />
                                    ) : (
                                        <div className={`absolute inset-0 bg-gradient-to-br ${proyecto.color || 'from-slate-700 to-slate-900'}`} />
                                    )}
                                    <div className="absolute inset-0 bg-black/35 z-0" />
                                    <div className="relative z-10">
                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-white/15 text-white border-white/30 backdrop-blur-sm`}>
                                            <BadgeIcon size={11} />
                                            {badge.label}
                                        </div>
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white/15 backdrop-blur-sm rounded-xl p-2.5 z-10">
                                        <Building2 size={22} className="text-white" />
                                    </div>
                                </div>

                                {/* Contenido */}
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-base leading-tight">{proyecto.nombre}</h3>
                                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                                                <MapPin size={11} />
                                                <span>{proyecto.ubicacion}</span>
                                            </div>
                                        </div>
                                        <span className="shrink-0 text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                                            {proyecto.tipo}
                                        </span>
                                    </div>

                                    <p className="text-xs text-gray-500 mt-2.5 line-clamp-2 leading-relaxed">
                                        {proyecto.descripcion}
                                    </p>

                                    {/* Progreso */}
                                    <div className="mt-4">
                                        <div className="flex justify-between items-center mb-1.5">
                                            <span className="text-xs text-gray-500 font-medium">Avance de obra</span>
                                            <span className="text-xs font-bold text-gray-700">{proyecto.progreso}%</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full bg-gradient-to-r ${proyecto.color || 'from-blue-600 to-indigo-700'} rounded-full transition-all`}
                                                style={{ width: `${proyecto.progreso}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Unidades */}
                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <div className="bg-gray-50 rounded-xl p-3">
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                <Home size={13} className="text-gray-400" />
                                                <span className="text-[10px] text-gray-400 uppercase font-semibold tracking-wide">Disponibles</span>
                                            </div>
                                            <p className="text-lg font-bold text-gray-900">{proyecto.unidadesDisponibles}</p>
                                            <p className="text-[10px] text-gray-400">de {proyecto.unidadesTotal} unidades ({pctDisponible}%)</p>
                                        </div>
                                        <div className="bg-gray-50 rounded-xl p-3">
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                <BarChart3 size={13} className="text-gray-400" />
                                                <span className="text-[10px] text-gray-400 uppercase font-semibold tracking-wide">Desde</span>
                                            </div>
                                            <p className="text-sm font-bold text-gray-900">{proyecto.precioDesde}</p>
                                            <p className="text-[10px] text-gray-400">Entrega: {proyecto.entregaEstimada}</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => setProyectoDetalle(proyecto)}
                                        className="mt-4 w-full py-2 rounded-xl text-xs font-semibold text-blue-950 border border-blue-950/20 hover:bg-blue-950 hover:text-white transition-all flex items-center justify-center gap-1.5"
                                    >
                                        <Eye size={13} />
                                        Ver detalles
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* ── Modal de nuevo proyecto ──────────────────────────────────── */}
            {showNuevoProyecto && canCreateProyecto && (
                <NuevoProyectoModal
                    onClose={() => setShowNuevoProyecto(false)}
                    onSave={handleNuevoProyecto}
                />
            )}

            {/* ── Panel de detalle ─────────────────────────────────────────── */}
            {proyectoDetalle && (
                <ProyectoDetailPanel
                    proyecto={proyectoDetalle}
                    onClose={() => setProyectoDetalle(null)}
                />
            )}
        </div>
    )
}

export default ProyectosPage
