import { useState, useRef, useCallback, useEffect } from 'react'
import {
    Upload,
    Search,
    Download,
    Eye,
    Trash2,
    X,
    ImageIcon,
    FileText,
    Video,
    Paperclip,
    Filter,
    Grid3X3,
    List,
    Plus,
    FolderOpen,
    Check,
    CloudUpload,
    ChevronDown,
    Lock,
} from 'lucide-react'
import type { Arte, CategoriaArte, TipoArchivo } from '../data/artes.types'
import {
    categoriaConfig,
    categoriasDisponibles,
    proyectosDisponibles,
    tipoArchivoIcono,
} from '../data/artes.types'
import { useAuth } from '@/hooks/useAuth'
import crmApi from '@/api/crmApi'

// ─── Ícono por tipo de archivo ────────────────────────────────────────────────

const TipoIcon = ({ tipo, size = 16 }: { tipo: TipoArchivo; size?: number }) => {
    const props = { size, className: 'shrink-0' }
    switch (tipo) {
        case 'imagen': return <ImageIcon {...props} />
        case 'pdf':    return <FileText {...props} />
        case 'video':  return <Video {...props} />
        default:       return <Paperclip {...props} />
    }
}

// ─── Modal de subida ──────────────────────────────────────────────────────────

interface UploadModalProps {
    onClose: () => void
    onUpload: (arte: Arte) => void
    proyectos: string[]
}

const UploadModal = ({ onClose, onUpload, proyectos }: UploadModalProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [dragging, setDragging] = useState(false)
    const [preview, setPreview] = useState<string | null>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [form, setForm] = useState({
        nombre: '',
        proyecto: proyectos[0] || proyectosDisponibles[0],
        categoria: 'Instagram Post' as CategoriaArte,
        descripcion: '',
        etiquetas: '',
    })

    const detectTipo = (file: File): TipoArchivo => {
        if (file.type.startsWith('image/')) return 'imagen'
        if (file.type === 'application/pdf') return 'pdf'
        if (file.type.startsWith('video/')) return 'video'
        return 'otro'
    }

    const formatSize = (bytes: number) => {
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    const handleFile = useCallback((file: File) => {
        setSelectedFile(file)
        setForm(f => ({
            ...f,
            nombre: f.nombre || file.name.replace(/\.[^/.]+$/, ''),
        }))
        const reader = new FileReader()
        reader.onload = (e) => setPreview(e.target?.result as string)
        reader.readAsDataURL(file)
    }, [])

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setDragging(false)
        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
    }

    const handleSubmit = async () => {
        if (!form.nombre.trim() || !selectedFile || uploading) return
        
        const formData = new FormData()
        formData.append('file', selectedFile)

        setUploading(true)
        setError(null)

        try {
            // 1. Subir el archivo al backend
            const uploadRes = await crmApi.post('/files/product', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            })

            const { secureUrl } = uploadRes.data

            // 2. Guardar en base de datos
            const payload = {
                nombre: form.nombre.trim(),
                proyecto: form.proyecto,
                categoria: form.categoria,
                tipoArchivo: detectTipo(selectedFile),
                previewUrl: secureUrl,
                fileUrl: secureUrl,
                tamaño: formatSize(selectedFile.size),
                descripcion: form.descripcion.trim(),
                etiquetas: form.etiquetas.split(',').map(t => t.trim()).filter(Boolean),
                colorPlaceholder: 'from-gray-400 to-gray-600',
            }

            const createRes = await crmApi.post('/artes', payload)
            onUpload(createRes.data)
            onClose()
        } catch (err: any) {
            console.error(err)
            setError(err.response?.data?.message || 'Error al subir el arte a la base de datos')
        } finally {
            setUploading(false)
        }
    }

    return (
        <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">

                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-100">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Subir Arte</h2>
                            <p className="text-xs text-gray-400 mt-0.5">Agrega material de marketing al repositorio</p>
                        </div>
                        <button onClick={onClose} disabled={uploading} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-6 space-y-5">
                        {/* Drop zone */}
                        <div
                            onDragOver={(e) => { e.preventDefault(); if (!uploading) setDragging(true) }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => { if (!uploading) fileInputRef.current?.click() }}
                            className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                                dragging
                                    ? 'border-blue-950 bg-blue-950/5'
                                    : 'border-gray-200 hover:border-blue-950/40 hover:bg-gray-50'
                            } ${uploading ? 'opacity-65 cursor-not-allowed' : ''}`}
                        >
                            {preview ? (
                                <div className="flex flex-col items-center gap-3">
                                    <img src={preview} alt="preview" className="max-h-40 rounded-xl object-contain shadow-sm" />
                                    <p className="text-sm font-medium text-gray-700">{selectedFile?.name}</p>
                                    <p className="text-xs text-gray-400">{selectedFile && formatSize(selectedFile.size)}</p>
                                    {!uploading && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setPreview(null); setSelectedFile(null) }}
                                            className="text-xs text-red-400 hover:text-red-600 underline underline-offset-2"
                                        >
                                            Cambiar archivo
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
                                        <CloudUpload size={26} className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-700">
                                            Arrastra tu archivo aquí o <span className="text-blue-950 underline">selecciona</span>
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">PNG, JPG, PDF, MP4 · Máx 200 MB</p>
                                    </div>
                                </div>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept="image/*,application/pdf,video/*"
                                disabled={uploading}
                                onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
                            />
                        </div>

                        {/* Formulario */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Nombre del arte *</label>
                                <input
                                    type="text"
                                    placeholder="ej. Post Instagram — Torre Esmeralda Junio"
                                    value={form.nombre}
                                    disabled={uploading}
                                    onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                                    className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 disabled:opacity-60"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Proyecto *</label>
                                <div className="relative mt-1">
                                    <select
                                        value={form.proyecto}
                                        disabled={uploading}
                                        onChange={e => setForm(f => ({ ...f, proyecto: e.target.value }))}
                                        className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 disabled:opacity-60"
                                    >
                                        {proyectos.map(p => <option key={p}>{p}</option>)}
                                    </select>
                                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Categoría *</label>
                                <div className="relative mt-1">
                                    <select
                                        value={form.categoria}
                                        disabled={uploading}
                                        onChange={e => setForm(f => ({ ...f, categoria: e.target.value as CategoriaArte }))}
                                        className="w-full appearance-none px-3 py-2.5 pr-8 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 disabled:opacity-60"
                                    >
                                        {categoriasDisponibles.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Descripción</label>
                                <textarea
                                    rows={2}
                                    placeholder="Breve descripción del uso y contexto del arte..."
                                    value={form.descripcion}
                                    disabled={uploading}
                                    onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
                                    className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 resize-none disabled:opacity-60"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    Etiquetas <span className="font-normal text-gray-400">(separadas por coma)</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="ej. junio2025, instagram, torre-esmeralda"
                                    value={form.etiquetas}
                                    disabled={uploading}
                                    onChange={e => setForm(f => ({ ...f, etiquetas: e.target.value }))}
                                    className="mt-1 w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 disabled:opacity-60"
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="text-xs text-red-500 bg-red-50 p-2.5 rounded-xl border border-red-100">
                                {error}
                            </p>
                        )}

                        {/* Acciones */}
                        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                            <button onClick={onClose} disabled={uploading} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-40">
                                Cancelar
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!form.nombre.trim() || !selectedFile || uploading}
                                className="flex items-center gap-2 px-5 py-2 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <Upload size={15} className={uploading ? 'animate-bounce' : ''} />
                                {uploading ? 'Subiendo...' : 'Subir Arte'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

// ─── Modal de vista previa ────────────────────────────────────────────────────

interface PreviewModalProps {
    arte: Arte
    onClose: () => void
    onDelete: (id: string | number) => void
    canDelete?: boolean
}

const PreviewModal = ({ arte, onClose, onDelete, canDelete = true }: PreviewModalProps) => {
    const cfg = categoriaConfig[arte.categoria]

    const handleDownload = () => {
        const a = document.createElement('a')
        a.href = arte.fileUrl
        a.download = arte.nombre
        a.click()
    }

    return (
        <>
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">

                    {/* Header */}
                    <div className="flex items-start justify-between p-5 border-b border-gray-100">
                        <div className="flex-1 min-w-0">
                            <h2 className="font-bold text-gray-900 truncate">{arte.nombre}</h2>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                                    {arte.categoria}
                                </span>
                                <span className="text-xs text-gray-400">{arte.proyecto}</span>
                            </div>
                        </div>
                        <button onClick={onClose} className="ml-3 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 shrink-0">
                            <X size={20} />
                        </button>
                    </div>

                    {/* Preview */}
                    <div className="bg-gray-100 flex items-center justify-center min-h-[280px] max-h-96">
                        {arte.tipoArchivo === 'imagen' ? (
                            <img
                                src={arte.previewUrl}
                                alt={arte.nombre}
                                className="max-h-96 max-w-full object-contain"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/800x400/1e3a8a/ffffff?text=${encodeURIComponent(arte.nombre)}&font=roboto`
                                }}
                            />
                        ) : arte.tipoArchivo === 'video' ? (
                            <div className="flex flex-col items-center gap-3 text-gray-400 py-12">
                                <Video size={56} className="opacity-30" />
                                <p className="text-sm">Vista previa no disponible para videos</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-3 text-gray-400 py-12">
                                <FileText size={56} className="opacity-30" />
                                <p className="text-sm">Vista previa de PDF</p>
                            </div>
                        )}
                    </div>

                    {/* Metadata */}
                    <div className="p-5">
                        {arte.descripcion && (
                            <p className="text-sm text-gray-600 leading-relaxed mb-4">{arte.descripcion}</p>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                            {[
                                { label: 'Tamaño', value: arte.tamaño },
                                { label: 'Dimensiones', value: arte.dimensiones || '—' },
                                { label: 'Subido por', value: arte.subidoPor },
                                { label: 'Fecha', value: new Date(arte.fechaSubida).toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric' }) },
                            ].map(item => (
                                <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{item.label}</p>
                                    <p className="text-xs font-semibold text-gray-700 mt-0.5 truncate">{item.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Etiquetas */}
                        {arte.etiquetas.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-5">
                                {arte.etiquetas.map(tag => (
                                    <span key={tag} className="text-[11px] bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Acciones */}
                        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                            {canDelete ? (
                                <button
                                    onClick={() => { onDelete(arte.id); onClose() }}
                                    className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 transition-colors"
                                >
                                    <Trash2 size={13} />
                                    Eliminar
                                </button>
                            ) : (
                                <div />
                            )}
                            <button
                                onClick={handleDownload}
                                className="flex items-center gap-2 px-5 py-2.5 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-semibold rounded-xl transition-colors"
                            >
                                <Download size={15} />
                                Descargar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

// ─── Tarjeta de arte ──────────────────────────────────────────────────────────

interface ArteCardProps {
    arte: Arte
    vistaLista: boolean
    onPreview: (arte: Arte) => void
}

const ArteCard = ({ arte, vistaLista, onPreview }: ArteCardProps) => {
    const cfg = categoriaConfig[arte.categoria]

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation()
        const a = document.createElement('a')
        a.href = arte.fileUrl
        a.download = arte.nombre
        a.click()
    }

    if (vistaLista) {
        return (
            <div
                onClick={() => onPreview(arte)}
                className="flex items-center gap-4 bg-white rounded-xl border border-gray-100 px-4 py-3 hover:shadow-md hover:border-gray-200 transition-all cursor-pointer group"
            >
                {/* Mini thumbnail */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${arte.colorPlaceholder} flex items-center justify-center shrink-0 overflow-hidden`}>
                    {arte.tipoArchivo === 'imagen' ? (
                        <img
                            src={arte.previewUrl}
                            alt={arte.nombre}
                            className="w-full h-full object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                    ) : (
                        <div className="text-xl">{tipoArchivoIcono[arte.tipoArchivo]}</div>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{arte.nombre}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                            {arte.categoria}
                        </span>
                        <span className="text-xs text-gray-400">{arte.proyecto}</span>
                        {arte.dimensiones && <span className="text-xs text-gray-400 hidden sm:inline">{arte.dimensiones}</span>}
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-gray-400 hidden md:inline">{arte.tamaño}</span>
                    <span className="text-xs text-gray-400 hidden lg:inline">
                        {new Date(arte.fechaSubida).toLocaleDateString('es-HN', { day: '2-digit', month: 'short' })}
                    </span>
                    <button
                        onClick={handleDownload}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100"
                    >
                        <Download size={15} />
                    </button>
                </div>
            </div>
        )
    }

    // Vista Grid
    return (
        <div
            onClick={() => onPreview(arte)}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-gray-200 transition-all cursor-pointer overflow-hidden group"
        >
            {/* Thumbnail */}
            <div className={`relative h-44 bg-gradient-to-br ${arte.colorPlaceholder} overflow-hidden`}>
                {arte.tipoArchivo === 'imagen' ? (
                    <img
                        src={arte.previewUrl}
                        alt={arte.nombre}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <span className="text-5xl opacity-60">{tipoArchivoIcono[arte.tipoArchivo]}</span>
                    </div>
                )}

                {/* Overlay en hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center gap-3">
                    <div className="opacity-0 group-hover:opacity-100 transition-all flex gap-2">
                        <button
                            onClick={(e) => { e.stopPropagation(); onPreview(arte) }}
                            className="p-2 bg-white rounded-xl shadow-lg text-gray-700 hover:text-blue-950 transition-colors"
                        >
                            <Eye size={16} />
                        </button>
                        <button
                            onClick={handleDownload}
                            className="p-2 bg-white rounded-xl shadow-lg text-gray-700 hover:text-emerald-600 transition-colors"
                        >
                            <Download size={16} />
                        </button>
                    </div>
                </div>

                {/* Badge tipo */}
                <div className="absolute top-2 left-2">
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border bg-white/90 ${cfg.color} ${cfg.border} backdrop-blur-sm`}>
                        <TipoIcon tipo={arte.tipoArchivo} size={10} />
                        {arte.categoria}
                    </div>
                </div>

                {/* Tamaño */}
                <div className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded-full">
                    {arte.tamaño}
                </div>
            </div>

            {/* Info */}
            <div className="p-3.5">
                <p className="text-sm font-semibold text-gray-800 leading-tight truncate">{arte.nombre}</p>
                <div className="flex items-center justify-between mt-2">
                    <p className="text-[11px] text-gray-400 truncate">{arte.subidoPor}</p>
                    <p className="text-[11px] text-gray-400 shrink-0 ml-2">
                        {new Date(arte.fechaSubida).toLocaleDateString('es-HN', { day: '2-digit', month: 'short' })}
                    </p>
                </div>
                {arte.dimensiones && (
                    <p className="text-[10px] text-gray-300 mt-0.5">{arte.dimensiones}</p>
                )}
            </div>
        </div>
    )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export const ArtesPage = () => {
    const { can } = useAuth()
    const canUpload = can('artes.upload')
    const canDelete = can('artes.delete')

    const [artes, setArtes] = useState<Arte[]>([])
    const [loading, setLoading] = useState(true)
    const [proyectos, setProyectos] = useState<string[]>(proyectosDisponibles)
    const [busqueda, setBusqueda] = useState('')
    const [filtroProyecto, setFiltroProyecto] = useState<string>('Todos')
    const [filtroCategoria, setFiltroCategoria] = useState<CategoriaArte | 'Todas'>('Todas')
    const [vistaLista, setVistaLista] = useState(false)
    const [showUpload, setShowUpload] = useState(false)
    const [artePreview, setArtePreview] = useState<Arte | null>(null)
    const [showFiltros, setShowFiltros] = useState(false)

    // Cargar artes y proyectos de la API
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const [artesRes, projectsRes] = await Promise.all([
                    crmApi.get('/artes'),
                    crmApi.get('/projects')
                ])
                setArtes(artesRes.data)
                if (projectsRes.data && projectsRes.data.length > 0) {
                    setProyectos(projectsRes.data.map((p: any) => p.nombre))
                }
            } catch (err) {
                console.error("Error loading artes or projects data:", err)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    // Filtrado
    const artesFiltrados = artes.filter(a => {
        const texto = busqueda.toLowerCase()
        const coincideTexto =
            a.nombre.toLowerCase().includes(texto) ||
            a.proyecto.toLowerCase().includes(texto) ||
            a.etiquetas.some(t => t.toLowerCase().includes(texto))
        const coincideProyecto = filtroProyecto === 'Todos' || a.proyecto === filtroProyecto
        const coincideCategoria = filtroCategoria === 'Todas' || a.categoria === filtroCategoria
        return coincideTexto && coincideProyecto && coincideCategoria
    })

    // Agrupar por proyecto
    const porProyecto = filtroProyecto !== 'Todos'
        ? { [filtroProyecto]: artesFiltrados }
        : artesFiltrados.reduce<Record<string, Arte[]>>((acc, a) => {
            if (!acc[a.proyecto]) acc[a.proyecto] = []
            acc[a.proyecto].push(a)
            return acc
        }, {})

    const handleUpload = (newArte: Arte) => setArtes(prev => [newArte, ...prev])
    
    const handleDelete = async (id: string | number) => {
        try {
            await crmApi.delete(`/artes/${id}`)
            setArtes(prev => prev.filter(a => a.id !== id))
        } catch (err) {
            console.error("Error deleting arte:", err)
            alert("No se pudo eliminar el arte. Inténtalo de nuevo.")
        }
    }

    const hayFiltros = filtroProyecto !== 'Todos' || filtroCategoria !== 'Todas'

    return (
        <div className="space-y-6">

            {/* ── Encabezado ──────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Banco de Artes</h1>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {artes.length} archivos · {proyectos.length} proyectos
                    </p>
                </div>
                {canUpload ? (
                    <button
                        onClick={() => setShowUpload(true)}
                        className="inline-flex items-center gap-2 bg-[#0d1b3e] hover:bg-blue-950 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors shadow-sm"
                    >
                        <Plus size={16} />
                        Subir Arte
                    </button>
                ) : (
                    <div className="inline-flex items-center gap-2 bg-gray-100 text-gray-400 text-sm font-medium px-4 py-2.5 rounded-xl border border-gray-200">
                        <Lock size={14} />
                        Solo lectura
                    </div>
                )}
            </div>

            {/* ── Banner informativo para ventas ─────────────────────────── */}
            {!canUpload && (
                <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                    <Lock size={16} className="text-amber-500 mt-0.5 shrink-0" />
                    <div>
                        <p className="text-sm font-semibold text-amber-800">Acceso de solo lectura</p>
                        <p className="text-xs text-amber-700 mt-0.5">
                            Puedes ver y descargar todos los artes. Solo el equipo de Marketing puede subir o eliminar archivos.
                        </p>
                    </div>
                </div>
            )}

            {/* ── KPIs rápidos ──────────────────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total archivos', value: artes.length, color: 'text-blue-950' },
                    { label: 'Imágenes', value: artes.filter(a => a.tipoArchivo === 'imagen').length, color: 'text-pink-600' },
                    { label: 'PDFs / Planos', value: artes.filter(a => a.tipoArchivo === 'pdf').length, color: 'text-emerald-600' },
                    { label: 'Videos', value: artes.filter(a => a.tipoArchivo === 'video').length, color: 'text-red-600' },
                ].map(kpi => (
                    <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-center">
                        <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{kpi.label}</p>
                    </div>
                ))}
            </div>

            {/* ── Barra de búsqueda y controles ──────────────────────────── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex flex-wrap gap-2 items-center">
                {/* Búsqueda */}
                <div className="relative flex-1 min-w-[180px]">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar arte, proyecto, etiqueta..."
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                    />
                </div>

                {/* Filtros toggle */}
                <button
                    onClick={() => setShowFiltros(!showFiltros)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-xl border transition-all ${
                        hayFiltros
                            ? 'bg-blue-950 text-white border-blue-950'
                            : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                    }`}
                >
                    <Filter size={14} />
                    Filtros
                    {hayFiltros && (
                        <span className="w-4 h-4 rounded-full bg-amber-400 text-[9px] font-bold text-blue-950 flex items-center justify-center">
                            {(filtroProyecto !== 'Todos' ? 1 : 0) + (filtroCategoria !== 'Todas' ? 1 : 0)}
                        </span>
                    )}
                </button>

                {/* Vista */}
                <div className="flex bg-gray-100 rounded-xl p-0.5">
                    <button
                        onClick={() => setVistaLista(false)}
                        className={`p-1.5 rounded-lg transition-all ${!vistaLista ? 'bg-white shadow-sm text-blue-950' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        <Grid3X3 size={16} />
                    </button>
                    <button
                        onClick={() => setVistaLista(true)}
                        className={`p-1.5 rounded-lg transition-all ${vistaLista ? 'bg-white shadow-sm text-blue-950' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        <List size={16} />
                    </button>
                </div>

                <p className="text-xs text-gray-400">{artesFiltrados.length} resultado{artesFiltrados.length !== 1 ? 's' : ''}</p>
            </div>

            {/* ── Panel de filtros ────────────────────────────────────────── */}
            {showFiltros && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Proyectos */}
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Proyecto</p>
                        <div className="flex flex-wrap gap-2">
                            {['Todos', ...proyectos].map(p => (
                                <button
                                    key={p}
                                    onClick={() => setFiltroProyecto(p)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                                        filtroProyecto === p
                                            ? 'bg-[#0d1b3e] text-white border-[#0d1b3e]'
                                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    {filtroProyecto === p && <Check size={11} />}
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Categorías */}
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Categoría</p>
                        <div className="flex flex-wrap gap-2">
                            {(['Todas', ...categoriasDisponibles] as (CategoriaArte | 'Todas')[]).map(c => {
                                const cfg = c !== 'Todas' ? categoriaConfig[c] : null
                                return (
                                    <button
                                        key={c}
                                        onClick={() => setFiltroCategoria(c)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                                            filtroCategoria === c
                                                ? cfg
                                                    ? `${cfg.bg} ${cfg.color} ${cfg.border}`
                                                    : 'bg-[#0d1b3e] text-white border-[#0d1b3e]'
                                                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                        }`}
                                    >
                                        {filtroCategoria === c && <Check size={11} />}
                                        {c}
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {hayFiltros && (
                        <button
                            onClick={() => { setFiltroProyecto('Todos'); setFiltroCategoria('Todas') }}
                            className="text-xs text-red-400 hover:text-red-600 underline underline-offset-2 transition-colors"
                        >
                            Limpiar filtros
                        </button>
                    )}
                </div>
            )}

            {/* ── Galería agrupada por proyecto ───────────────────────────── */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <div className="w-8 h-8 border-4 border-[#0d1b3e] border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="text-sm">Cargando banco de artes...</p>
                </div>
            ) : artesFiltrados.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <FolderOpen size={48} className="mb-3 opacity-30" />
                    <p className="text-sm font-medium">No se encontraron artes</p>
                    {canUpload && (
                        <button
                            onClick={() => setShowUpload(true)}
                            className="mt-4 text-sm text-blue-950 font-semibold underline underline-offset-2"
                        >
                            Subir el primero
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-8">
                    {Object.entries(porProyecto).map(([proyecto, items]) => (
                        <div key={proyecto}>
                            {/* Header de sección */}
                            <div className="flex items-center gap-3 mb-3">
                                <div className="flex items-center gap-2">
                                    <FolderOpen size={16} className="text-amber-500" />
                                    <h2 className="text-sm font-bold text-gray-800">{proyecto}</h2>
                                    <span className="text-[11px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                        {items.length} archivo{items.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <div className="flex-1 h-px bg-gray-100" />
                            </div>

                            {/* Grid o Lista */}
                            {vistaLista ? (
                                <div className="space-y-2">
                                    {items.map(arte => (
                                        <ArteCard key={arte.id} arte={arte} vistaLista onPreview={setArtePreview} />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    {items.map(arte => (
                                        <ArteCard key={arte.id} arte={arte} vistaLista={false} onPreview={setArtePreview} />
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* ── Modales ───────────────────────────────────────────────── */}
            {showUpload && canUpload && (
                <UploadModal 
                    onClose={() => setShowUpload(false)} 
                    onUpload={handleUpload} 
                    proyectos={proyectos}
                />
            )}
            {artePreview && (
                <PreviewModal
                    arte={artePreview}
                    onClose={() => setArtePreview(null)}
                    onDelete={handleDelete}
                    canDelete={canDelete}
                />
            )}
        </div>
    )
}

export default ArtesPage
