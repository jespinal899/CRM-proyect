// ─── Categorías de artes ──────────────────────────────────────────────────────

export type CategoriaArte =
    | 'Instagram Post'
    | 'Instagram Story'
    | 'Facebook Banner'
    | 'Google Display'
    | 'Brochure'
    | 'Plano'
    | 'Video'
    | 'WhatsApp'
    | 'Otro'

export type TipoArchivo = 'imagen' | 'pdf' | 'video' | 'otro'

// ─── Arte individual ──────────────────────────────────────────────────────────

export interface Arte {
    id: string | number
    nombre: string
    proyecto: string
    categoria: CategoriaArte
    tipoArchivo: TipoArchivo
    /** URL de vista previa (dataURL si fue subido, o URL mock si es demo) */
    previewUrl: string
    /** URL del archivo para descarga */
    fileUrl: string
    tamaño: string           // ej. "2.4 MB"
    dimensiones?: string     // ej. "1080x1080"
    fechaSubida: string      // ISO date string
    subidoPor: string
    descripcion?: string
    etiquetas: string[]
    /** Color de fondo para placeholder cuando no hay imagen real */
    colorPlaceholder: string
}

// ─── Configuración visual de categorías ──────────────────────────────────────

export const categoriaConfig: Record<CategoriaArte, {
    color: string
    bg: string
    border: string
}> = {
    'Instagram Post':   { color: 'text-pink-600',   bg: 'bg-pink-50',   border: 'border-pink-200' },
    'Instagram Story':  { color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
    'Facebook Banner':  { color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200' },
    'Google Display':   { color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200' },
    'Brochure':         { color: 'text-emerald-600',bg: 'bg-emerald-50',border: 'border-emerald-200' },
    'Plano':            { color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    'Video':            { color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200' },
    'WhatsApp':         { color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
    'Otro':             { color: 'text-gray-600',   bg: 'bg-gray-50',   border: 'border-gray-200' },
}

export const tipoArchivoIcono: Record<TipoArchivo, string> = {
    imagen: '🖼️',
    pdf:    '📄',
    video:  '🎬',
    otro:   '📎',
}

export const proyectosDisponibles = [
    'Torre Esmeralda',
    'Proyecto Arboleda',
    'Proyecto Mirador',
    'Cumbres Residencial',
    'Plaza Montero',
    'Bosque Alto',
]

export const categoriasDisponibles: CategoriaArte[] = [
    'Instagram Post',
    'Instagram Story',
    'Facebook Banner',
    'Google Display',
    'Brochure',
    'Plano',
    'Video',
    'WhatsApp',
    'Otro',
]
