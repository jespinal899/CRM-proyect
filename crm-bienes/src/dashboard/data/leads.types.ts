// ─── Tipos base ──────────────────────────────────────────────────────────────

export type EstadoLead = 'Nuevo' | 'Seguimiento' | 'Cerrado' | 'Perdido'

export type TipoInteraccion =
    | 'llamada'
    | 'nota'
    | 'reunion'
    | 'email'
    | 'whatsapp'
    | 'visita'
    | 'cierre'

// ─── Interacción / entrada del historial ──────────────────────────────────────

export interface Interaccion {
    id: string
    tipo: TipoInteraccion
    titulo: string
    descripcion: string
    fecha: string        // ISO string
    hora: string         // HH:MM
    vendedor: string
    resultado?: 'positivo' | 'negativo' | 'neutro'
    duracion?: string    // ej. "15 min"
}

// ─── Lead completo ────────────────────────────────────────────────────────────

export interface Lead {
    id: string
    nombre: string
    email: string
    telefono: string
    proyecto: string
    propiedad?: string
    estado: EstadoLead
    fecha: string
    vendedor: string
    fuente: string
    presupuesto: string
    notas?: string
    interacciones: Interaccion[]
}

// ─── Configuración visual de estados ─────────────────────────────────────────

export const estadoConfig: Record<EstadoLead, { className: string; dot: string; label: string }> = {
    Nuevo:       { className: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500',    label: 'Nuevo' },
    Seguimiento: { className: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-500',   label: 'Seguimiento' },
    Cerrado:     { className: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500', label: 'Cerrado' },
    Perdido:     { className: 'bg-red-100 text-red-500',      dot: 'bg-red-400',     label: 'Perdido' },
}

// ─── Configuración visual de interacciones ────────────────────────────────────

export const tipoInteraccionConfig: Record<TipoInteraccion, {
    label: string
    color: string
    bg: string
    border: string
}> = {
    llamada:  { label: 'Llamada',   color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200' },
    nota:     { label: 'Nota',      color: 'text-gray-600',   bg: 'bg-gray-50',   border: 'border-gray-200' },
    reunion:  { label: 'Reunión',   color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
    email:    { label: 'Email',     color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    whatsapp: { label: 'WhatsApp',  color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
    visita:   { label: 'Visita',    color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200' },
    cierre:   { label: 'Cierre',    color: 'text-emerald-700',bg: 'bg-emerald-50',border: 'border-emerald-200' },
}

export const vendedores = [
    'Carlos Méndez',
    'Ana Rodríguez',
    'Luis Torres',
    'María López',
    'Pedro Sánchez',
]
