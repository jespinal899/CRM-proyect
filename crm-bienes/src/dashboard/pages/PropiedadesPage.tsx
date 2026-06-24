import { useState, useEffect } from 'react'
import {
    Building2,
    MapPin,
    BedDouble,
    Bath,
    Maximize2,
    Search,
    SlidersHorizontal,
    Plus,
    Tag,
    CheckCircle2,
    Clock,
    XCircle,
    Lock,
    X,
    Trash2,
    Database,
    FolderOpen,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import crmApi from '@/api/crmApi'

type TipoPropiedad = 'Casa' | 'Departamento' | 'Local' | 'Townhouse' | 'Residencia'
type EstadoPropiedad = 'Disponible' | 'Reservado' | 'Vendido'

export interface Propiedad {
    id: string
    titulo: string
    proyecto: string
    tipo: TipoPropiedad
    estado: EstadoPropiedad
    precio: string
    m2: number
    recamaras: number
    banos: number
    ubicacion: string
    nivel?: number
    color: string
    descripcion: string
    imagen?: string
}

interface PropiedadMetadata {
    proyecto: string
    tipo: TipoPropiedad
    estado: EstadoPropiedad
    m2: number
    recamaras: number
    banos: number
    ubicacion: string
    nivel?: number
    color: string
    descripcion: string
    imagen?: string
}

const proyectosDisponibles = [
    'Torre Esmeralda',
    'Proyecto Arboleda',
    'Proyecto Mirador',
    'Cumbres Residencial',
    'Plaza Montero',
    'Bosque Alto',
]

const tiposDisponibles: TipoPropiedad[] = ['Casa', 'Departamento', 'Local', 'Townhouse', 'Residencia']
const estadosDisponibles: EstadoPropiedad[] = ['Disponible', 'Reservado', 'Vendido']

const getProyectoColor = (proyecto: string): string => {
    switch (proyecto) {
        case 'Torre Esmeralda': return 'from-emerald-500 to-teal-600'
        case 'Proyecto Arboleda': return 'from-green-500 to-lime-600'
        case 'Plaza Montero': return 'from-purple-500 to-violet-600'
        case 'Bosque Alto': return 'from-rose-500 to-pink-600'
        case 'Cumbres Residencial': return 'from-amber-500 to-orange-600'
        default: return 'from-blue-500 to-indigo-600'
    }
}

// Mapea un producto de NestJS a una propiedad del frontend
const mapProductToPropiedad = (product: any): Propiedad => {
    let meta: PropiedadMetadata = {
        proyecto: 'General',
        tipo: 'Casa',
        estado: 'Disponible',
        m2: 0,
        recamaras: 0,
        banos: 0,
        ubicacion: 'Ubicación General',
        color: 'from-blue-500 to-indigo-600',
        descripcion: product.description || '',
        imagen: '',
    }

    try {
        if (product.description && product.description.startsWith('{')) {
            const parsed = JSON.parse(product.description)
            meta = { ...meta, ...parsed }
        }
    } catch (e) {
        // Fallback si no es JSON (como los datos de prueba de la ropa)
        meta.descripcion = product.description || ''
        meta.proyecto = product.tags?.[0] || 'General'
        meta.tipo = 'Departamento'
        meta.estado = 'Disponible'
        meta.color = 'from-slate-500 to-slate-700'
    }

    const firstImage = product.images && product.images.length > 0 ? product.images[0] : '';

    return {
        id: product.id,
        titulo: product.title,
        proyecto: meta.proyecto,
        tipo: meta.tipo,
        estado: meta.estado,
        precio: `$${product.price.toLocaleString('en-US')}`,
        m2: meta.m2 || 80,
        recamaras: meta.recamaras || 2,
        banos: meta.banos || 1,
        ubicacion: meta.ubicacion || 'Tegucigalpa, Honduras',
        nivel: meta.nivel,
        color: meta.color,
        descripcion: meta.descripcion,
        imagen: firstImage || meta.imagen || '',
    }
}

// ─── Modal de Nueva Propiedad ──────────────────────────────────────────────────

interface NuevoPropiedadModalProps {
    onClose: () => void
    onSave: () => void
    proyectos: any[]
    propiedades: Propiedad[]
}

const NuevoPropiedadModal = ({ onClose, onSave, proyectos, propiedades }: NuevoPropiedadModalProps) => {
    const proyectosDisponibles = proyectos.filter(p => {
        const registeredCount = propiedades.filter(prop => prop.proyecto === p.nombre).length;
        return registeredCount < p.unidadesTotal;
    });

    const [form, setForm] = useState({
        titulo: '',
        proyecto: proyectosDisponibles[0]?.nombre || '',
        tipo: tiposDisponibles[0],
        estado: estadosDisponibles[0],
        precio: '',
        m2: '',
        recamaras: '',
        banos: '',
        ubicacion: '',
        nivel: '',
        descripcion: '',
        imagen: '',
    })

    useEffect(() => {
        if (proyectosDisponibles.length > 0 && !form.proyecto) {
            setForm(f => ({ ...f, proyecto: proyectosDisponibles[0].nombre }))
        }
    }, [proyectosDisponibles])

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [uploadingImage, setUploadingImage] = useState(false)
    const [saved, setSaved] = useState(false)

    const isValid = form.titulo.trim() && form.precio.trim() && form.m2.trim() && form.ubicacion.trim() && !loading && !uploadingImage

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setUploadingImage(true)
        setError('')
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
            setError(message)
        } finally {
            setUploadingImage(false)
        }
    }

    const handleSubmit = async () => {
        if (!isValid) return
        setError('')
        setLoading(true)

        const numericPrice = parseFloat(form.precio.replace(/[^0-9.-]+/g, "")) || 0
        const metadata: PropiedadMetadata = {
            proyecto: form.proyecto,
            tipo: form.tipo as TipoPropiedad,
            estado: form.estado as EstadoPropiedad,
            m2: parseFloat(form.m2) || 0,
            recamaras: parseInt(form.recamaras) || 0,
            banos: parseInt(form.banos) || 0,
            ubicacion: form.ubicacion.trim(),
            nivel: form.nivel ? parseInt(form.nivel) : undefined,
            color: getProyectoColor(form.proyecto),
            descripcion: form.descripcion.trim(),
            imagen: form.imagen,
        }

        try {
            await crmApi.post('/products', {
                title: form.titulo.trim(),
                price: numericPrice,
                description: JSON.stringify(metadata),
                slug: form.titulo.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now(),
                sizes: [form.tipo],
                gender: 'unisex',
                tags: [form.proyecto.toLowerCase().replace(/[^a-z0-9]+/g, '-')],
                images: form.imagen ? [form.imagen] : []
            })
            setSaved(true)
            onSave()
            setTimeout(() => onClose(), 1200)
        } catch (err: any) {
            console.error(err)
            setError(err.response?.data?.message || 'Error al guardar la propiedad')
        } finally {
            setLoading(false)
        }
    }

    const update = (field: string, value: string) =>
        setForm(f => ({ ...f, [field]: value }))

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
                            <h2 className="text-lg font-bold text-gray-900">¡Propiedad Registrada!</h2>
                            <p className="text-sm text-gray-500 text-center">
                                <span className="font-semibold text-gray-700">{form.titulo}</span> ha sido agregada exitosamente.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center">
                                        <Building2 size={20} className="text-amber-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Nueva Propiedad</h2>
                                        <p className="text-xs text-gray-400 mt-0.5">Registra un nuevo activo en la base de datos</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                {error && (
                                    <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">
                                        <XCircle size={15} className="shrink-0" />
                                        {error}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="sm:col-span-2">
                                        <label className="text-xs font-semibold text-gray-500">Título de la Propiedad *</label>
                                        <input
                                            type="text"
                                            placeholder="ej. Departamento 4B"
                                            value={form.titulo}
                                            onChange={e => update('titulo', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500">Proyecto *</label>
                                        <div className="relative mt-1">
                                            <select
                                                value={form.proyecto}
                                                onChange={e => update('proyecto', e.target.value)}
                                                className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                            >
                                                {proyectosDisponibles.length === 0 ? (
                                                    <option value="">No hay proyectos con capacidad disponible</option>
                                                ) : (
                                                    proyectosDisponibles.map(p => (
                                                        <option key={p.id} value={p.nombre}>
                                                            {p.nombre} ({propiedades.filter(prop => prop.proyecto === p.nombre).length}/{p.unidadesTotal} lotes)
                                                        </option>
                                                    ))
                                                )}
                                            </select>
                                            <Clock size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500">Tipo de Propiedad *</label>
                                        <div className="relative mt-1">
                                            <select
                                                value={form.tipo}
                                                onChange={e => update('tipo', e.target.value)}
                                                className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                            >
                                                {tiposDisponibles.map(t => <option key={t}>{t}</option>)}
                                            </select>
                                            <Clock size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500">Precio (Dólares USD) *</label>
                                        <input
                                            type="number"
                                            placeholder="ej. 150000"
                                            value={form.precio}
                                            onChange={e => update('precio', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500">Superficie (m²) *</label>
                                        <input
                                            type="number"
                                            placeholder="ej. 98"
                                            value={form.m2}
                                            onChange={e => update('m2', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500">Recámaras</label>
                                        <input
                                            type="number"
                                            placeholder="ej. 3"
                                            value={form.recamaras}
                                            onChange={e => update('recamaras', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-500">Baños</label>
                                        <input
                                            type="number"
                                            placeholder="ej. 2"
                                            value={form.banos}
                                            onChange={e => update('banos', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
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
                                        <label className="text-xs font-semibold text-gray-500">Nivel / Piso (Opcional)</label>
                                        <input
                                            type="number"
                                            placeholder="ej. 4"
                                            value={form.nivel}
                                            onChange={e => update('nivel', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="text-xs font-semibold text-gray-500">Estado de Disponibilidad *</label>
                                        <div className="relative mt-1">
                                            <select
                                                value={form.estado}
                                                onChange={e => update('estado', e.target.value)}
                                                className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 cursor-pointer"
                                            >
                                                {estadosDisponibles.map(e => <option key={e}>{e}</option>)}
                                            </select>
                                            <Clock size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="text-xs font-semibold text-gray-500">Descripción</label>
                                        <textarea
                                            rows={2}
                                            placeholder="Detalles sobre acabados, amenidades..."
                                            value={form.descripcion}
                                            onChange={e => update('descripcion', e.target.value)}
                                            className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 resize-none"
                                        />
                                    </div>

                                    {/* Subida de Imagen */}
                                    <div className="sm:col-span-2">
                                        <label className="text-xs font-semibold text-gray-500 block mb-1">Imagen de la Propiedad (Opcional)</label>
                                        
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

                                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                                    <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={!isValid || loading}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-40 shadow-sm"
                                    >
                                        {loading ? 'Guardando...' : 'Registrar Activo'}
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

// ─── Panel de Detalle de la Propiedad (Ficha Completa) ──────────────────────────

interface PropiedadDetailPanelProps {
    propiedad: Propiedad
    onClose: () => void
}

const PropiedadDetailPanel = ({ propiedad, onClose }: PropiedadDetailPanelProps) => {
    const estado = estadoConfig[propiedad.estado]
    const EstadoIcon = estado.icon

    return (
        <>
            <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-45" onClick={onClose} />
            <div className="fixed inset-y-0 right-0 w-full sm:w-[560px] bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
                
                {/* Header con imagen / gradiente */}
                <div className="h-48 relative shrink-0 overflow-hidden flex items-end p-6 bg-slate-900">
                    {propiedad.imagen ? (
                        <img src={propiedad.imagen} alt={propiedad.titulo} className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                        <div className={`absolute inset-0 bg-gradient-to-br ${propiedad.color}`} />
                    )}
                    <div className="absolute inset-0 bg-black/45 z-0" />
                    <div className="relative z-10 w-full">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${estado.className} bg-white/90 mb-3`}>
                                    <EstadoIcon size={11} />
                                    {estado.label}
                                </div>
                                <h2 className="text-white font-bold text-xl leading-tight">{propiedad.titulo}</h2>
                                <div className="flex items-center gap-1.5 mt-1.5 text-white/70 text-sm">
                                    <MapPin size={13} />
                                    <span>{propiedad.proyecto} · {propiedad.ubicacion}</span>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer">
                                <X size={20} />
                            </button>
                        </div>

                        {/* KPIs en el header */}
                        <div className="grid grid-cols-3 gap-2 mt-4">
                            {[
                                { label: 'Precio', value: propiedad.precio },
                                { label: 'Tipo', value: propiedad.tipo },
                                { label: 'Superficie', value: `${propiedad.m2} m²` },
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
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Descripción */}
                    <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Descripción</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">{propiedad.descripcion || 'Sin descripción'}</p>
                    </div>

                    {/* Ficha técnica */}
                    <div className="bg-gray-50 rounded-2xl p-4 space-y-3.5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Building2 size={13} />
                            Ficha Técnica
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-[10px] text-gray-400 uppercase font-semibold">Proyecto</span>
                                <p className="text-sm font-bold text-gray-800">{propiedad.proyecto}</p>
                            </div>
                            <div>
                                <span className="text-[10px] text-gray-400 uppercase font-semibold">Tipo</span>
                                <p className="text-sm font-bold text-gray-800">{propiedad.tipo}</p>
                            </div>
                            <div>
                                <span className="text-[10px] text-gray-400 uppercase font-semibold">Superficie</span>
                                <p className="text-sm font-bold text-gray-800">{propiedad.m2} m²</p>
                            </div>
                            <div>
                                <span className="text-[10px] text-gray-400 uppercase font-semibold">Ubicación</span>
                                <p className="text-sm font-bold text-gray-800">{propiedad.ubicacion}</p>
                            </div>
                            {propiedad.nivel !== undefined && (
                                <div>
                                    <span className="text-[10px] text-gray-400 uppercase font-semibold">Nivel / Piso</span>
                                    <p className="text-sm font-bold text-gray-800">Piso {propiedad.nivel}</p>
                                </div>
                            )}
                            <div>
                                <span className="text-[10px] text-gray-400 uppercase font-semibold">Estado</span>
                                <p className="text-sm font-bold text-gray-800">{propiedad.estado}</p>
                            </div>
                        </div>
                    </div>

                    {/* Características */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5">
                            <span className="text-base"><BedDouble size={16} className="text-gray-400" /></span>
                            <div>
                                <span className="text-[9px] text-gray-400 uppercase font-semibold block leading-none">Recámaras</span>
                                <span className="text-xs font-bold text-gray-700">{propiedad.recamaras || 0} recámaras</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2.5">
                            <span className="text-base"><Bath size={16} className="text-gray-400" /></span>
                            <div>
                                <span className="text-[9px] text-gray-400 uppercase font-semibold block leading-none">Baños</span>
                                <span className="text-xs font-bold text-gray-700">{propiedad.banos || 0} baños</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

// ─── Componente Principal ──────────────────────────────────────────────────────

const estadoConfig: Record<EstadoPropiedad, { label: string; className: string; icon: React.ElementType }> = {
    Disponible: { label: 'Disponible', className: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
    Reservado: { label: 'Reservado', className: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
    Vendido: { label: 'Vendido', className: 'bg-gray-100 text-gray-500 border-gray-200', icon: XCircle },
}

const tipoFiltros: (TipoPropiedad | 'Todos')[] = ['Todos', 'Casa', 'Departamento', 'Local', 'Townhouse', 'Residencia']

export const PropiedadesPage = () => {
    const { can, isAdmin } = useAuth()
    const canCreatePropiedad = can('propiedades.create')

    const [propiedades, setPropiedades] = useState<Propiedad[]>([])
    const [proyectos, setProyectos] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [seeding, setSeeding] = useState(false)

    const [filtroTipo, setFiltroTipo] = useState<TipoPropiedad | 'Todos'>('Todos')
    const [filtroEstado, setFiltroEstado] = useState<EstadoPropiedad | 'Todos'>('Todos')
    const [busqueda, setBusqueda] = useState('')
    const [showNuevoModal, setShowNuevoModal] = useState(false)
    const [propiedadDetalle, setPropiedadDetalle] = useState<Propiedad | null>(null)

    const fetchPropiedades = async () => {
        setLoading(true)
        setError('')
        try {
            const response = await crmApi.get('/products?limit=100')
            const rawProducts = response.data.products || (Array.isArray(response.data) ? response.data : [])
            const data = rawProducts.map(mapProductToPropiedad)
            setPropiedades(data)
        } catch (err: any) {
            console.error(err)
            setError('No se pudo conectar al servidor de base de datos. Asegúrate de que el backend esté ejecutándose.')
        } finally {
            setLoading(false)
        }
    }

    const fetchProyectos = async () => {
        try {
            const { data } = await crmApi.get<any[]>('/projects')
            setProyectos(data)
        } catch (err) {
            console.error('Error fetching projects:', err)
        }
    }

    useEffect(() => {
        fetchPropiedades()
        fetchProyectos()
    }, [])

    const handleSeedDB = async () => {
        setSeeding(true)
        setError('')
        try {
            await crmApi.get('/seed')
            await fetchPropiedades()
        } catch (err: any) {
            console.error(err)
            setError('Error al ejecutar la semilla del backend.')
        } finally {
            setSeeding(false)
        }
    }

    const handleDeletePropiedad = async (id: string) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar esta propiedad permanentemente de la base de datos?')) return
        try {
            await crmApi.delete(`/products/${id}`)
            setPropiedades(prev => prev.filter(p => p.id !== id))
        } catch (err: any) {
            console.error(err)
            alert(err.response?.data?.message || 'Error al eliminar la propiedad')
        }
    }

    const propiedadesFiltradas = propiedades.filter((p) => {
        const coincideBusqueda =
            p.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
            p.proyecto.toLowerCase().includes(busqueda.toLowerCase()) ||
            p.ubicacion.toLowerCase().includes(busqueda.toLowerCase())
        const coincideTipo = filtroTipo === 'Todos' || p.tipo === filtroTipo
        const coincideEstado = filtroEstado === 'Todos' || p.estado === filtroEstado
        return coincideBusqueda && coincideTipo && coincideEstado
    })

    const disponibles = propiedades.filter(p => p.estado === 'Disponible').length
    const reservadas = propiedades.filter(p => p.estado === 'Reservado').length
    const vendidas = propiedades.filter(p => p.estado === 'Vendido').length

    return (
        <div className="space-y-6">
            {/* Encabezado */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Propiedades</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {disponibles} disponibles · {reservadas} reservadas · {vendidas} vendidas (Persistidas en Postgres)
                    </p>
                </div>
                <div className="flex gap-2">
                    {propiedades.length === 0 && !loading && (
                        <button
                            onClick={handleSeedDB}
                            disabled={seeding}
                            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm cursor-pointer"
                        >
                            <Database size={16} />
                            {seeding ? 'Cargando Semilla...' : 'Cargar Datos Semilla'}
                        </button>
                    )}
                    {canCreatePropiedad ? (
                        <button
                            onClick={() => setShowNuevoModal(true)}
                            className="inline-flex items-center gap-2 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shadow-sm cursor-pointer"
                        >
                            <Plus size={16} />
                            Nueva Propiedad
                        </button>
                    ) : (
                        <div className="inline-flex items-center gap-2 bg-gray-100 text-gray-400 text-sm font-medium px-4 py-2.5 rounded-xl border border-gray-200">
                            <Lock size={14} />
                            Solo lectura
                        </div>
                    )}
                </div>
            </div>

            {/* Error banner */}
            {error && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-red-700 bg-red-50 border border-red-200 p-4 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-2">
                        <XCircle size={18} className="shrink-0" />
                        <span>{error}</span>
                    </div>
                    {error.includes('servidor') && (
                        <button
                            onClick={fetchPropiedades}
                            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                            Reintentar Conexión
                        </button>
                    )}
                </div>
            )}

            {/* Resumen rápido */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Disponibles', value: disponibles, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
                    { label: 'Reservadas', value: reservadas, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
                    { label: 'Vendidas', value: vendidas, color: 'text-gray-500', bg: 'bg-gray-50 border-gray-100' },
                ].map((s) => (
                    <div key={s.label} className={`${s.bg} border rounded-xl p-4 text-center`}>
                        <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Filtros */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <div className="relative flex-1 max-w-xs">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar propiedad..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full pl-8 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <SlidersHorizontal size={14} className="text-gray-400" />
                    <span className="text-xs text-gray-400 font-medium">Tipo:</span>
                    {tipoFiltros.map((t) => (
                        <button
                            key={t}
                            onClick={() => setFiltroTipo(t as TipoPropiedad | 'Todos')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                filtroTipo === t
                                    ? 'bg-[#0d1b3e] text-white'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    <span className="text-xs text-gray-400 font-medium">Estado:</span>
                    {(['Todos', 'Disponible', 'Reservado', 'Vendido'] as const).map((e) => (
                        <button
                            key={e}
                            onClick={() => setFiltroEstado(e as EstadoPropiedad | 'Todos')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                filtroEstado === e
                                    ? 'bg-[#0d1b3e] text-white'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                        >
                            {e}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid de propiedades */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <div className="w-10 h-10 border-4 border-[#0d1b3e] border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="text-sm">Cargando catálogo desde la base de datos...</p>
                </div>
            ) : propiedadesFiltradas.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white rounded-2xl border border-gray-100">
                    <Building2 size={48} className="mb-3 opacity-30" />
                    <p className="text-sm">No se encontraron propiedades registradas</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {propiedadesFiltradas.map((prop) => {
                        const estado = estadoConfig[prop.estado]
                        const EstadoIcon = estado.icon
                        return (
                            <div
                                key={prop.id}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden relative group flex flex-col justify-between"
                            >
                                <div>
                                    {/* Botón de eliminar para admin */}
                                    {isAdmin && (
                                        <button
                                            onClick={() => handleDeletePropiedad(prop.id)}
                                            className="absolute top-3 left-3 bg-red-600 hover:bg-red-700 text-white p-2 rounded-xl transition-all shadow-md opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                                            title="Eliminar de la Base de Datos"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    )}

                                    {/* Imagen real / simulada */}
                                    <div className="h-36 relative overflow-hidden flex items-center justify-center bg-slate-100">
                                        {prop.imagen ? (
                                            <img 
                                                src={prop.imagen} 
                                                alt={prop.titulo} 
                                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                                            />
                                        ) : (
                                            <div className={`absolute inset-0 bg-gradient-to-br ${prop.color}`} />
                                        )}
                                        <div className="absolute inset-0 bg-black/10 z-0" />
                                        {!prop.imagen && <Building2 size={48} className="text-white/30 relative z-1" />}
                                        {prop.nivel && (
                                            <div className="absolute top-3 left-12 bg-black/30 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full z-1">
                                                Nivel {prop.nivel}
                                            </div>
                                        )}
                                        <div className={`absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${estado.className} bg-white/90 z-1`}>
                                            <EstadoIcon size={10} />
                                            {estado.label}
                                        </div>
                                        <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-xl z-1">
                                            {prop.precio}
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-4 pb-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-gray-900 line-clamp-1">{prop.titulo}</h3>
                                                <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-400">
                                                    <MapPin size={10} />
                                                    <span className="line-clamp-1">{prop.proyecto} · {prop.ubicacion}</span>
                                                </div>
                                            </div>
                                            <span className="shrink-0 flex items-center gap-1 text-[10px] font-semibold bg-gray-100 text-gray-500 px-2 py-1 rounded-lg">
                                                <Tag size={9} />
                                                {prop.tipo}
                                            </span>
                                        </div>

                                        <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed h-8">{prop.descripcion || 'Sin descripción'}</p>

                                        {/* Specs */}
                                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                                <Maximize2 size={13} className="text-gray-400" />
                                                <span className="font-semibold">{prop.m2} m²</span>
                                            </div>
                                            {prop.recamaras > 0 && (
                                                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                                    <BedDouble size={13} className="text-gray-400" />
                                                    <span className="font-semibold">{prop.recamaras} rec.</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                                <Bath size={13} className="text-gray-400" />
                                                <span className="font-semibold">{prop.banos} baño{prop.banos > 1 ? 's' : ''}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 pt-3">
                                    <button 
                                        onClick={() => setPropiedadDetalle(prop)}
                                        className="w-full py-2 rounded-xl text-xs font-semibold text-blue-950 border border-blue-950/20 hover:bg-blue-950 hover:text-white transition-all cursor-pointer"
                                    >
                                        Ver ficha completa
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Modal de nueva propiedad */}
            {showNuevoModal && canCreatePropiedad && (
                <NuevoPropiedadModal
                    onClose={() => setShowNuevoModal(false)}
                    onSave={fetchPropiedades}
                    proyectos={proyectos}
                    propiedades={propiedades}
                />
            )}

            {/* Detalle (Ficha Completa) */}
            {propiedadDetalle && (
                <PropiedadDetailPanel
                    propiedad={propiedadDetalle}
                    onClose={() => setPropiedadDetalle(null)}
                />
            )}
        </div>
    )
}

export default PropiedadesPage
