import { useState } from 'react'
import crmApi from '@/api/crmApi'
import {
    X,
    Phone,
    Mail,
    Building2,
    User,
    Tag,
    DollarSign,
    CalendarDays,
    MessageSquare,
    PhoneCall,
    NotebookPen,
    Users,
    Handshake,
    Send,
    ChevronDown,
    Clock,
    CheckCircle2,
    XCircle,
    Minus,
    Info,
    FileText,
    Plus,
} from 'lucide-react'
import type { Lead, TipoInteraccion, Interaccion } from '../data/leads.types'
import {
    estadoConfig,
    tipoInteraccionConfig,
    vendedores,
} from '../data/leads.types'
import { useAuth } from '@/hooks/useAuth'

// ─── Iconos por tipo de interacción ──────────────────────────────────────────

const tipoIcono: Record<TipoInteraccion, React.ElementType> = {
    llamada:  PhoneCall,
    nota:     NotebookPen,
    reunion:  Users,
    email:    Mail,
    whatsapp: MessageSquare,
    visita:   Building2,
    cierre:   Handshake,
}

const resultadoIcono = {
    positivo: <CheckCircle2 size={13} className="text-emerald-500" />,
    negativo: <XCircle size={13} className="text-red-400" />,
    neutro:   <Minus size={13} className="text-gray-400" />,
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface LeadDetailPanelProps {
    lead: Lead
    onClose: () => void
    onUpdateLead: (updatedLead: Lead) => void
}

// ─── Formulario para agregar interacción ──────────────────────────────────────

interface NuevaInteraccionForm {
    tipo: TipoInteraccion
    titulo: string
    descripcion: string
    duracion: string
    resultado: 'positivo' | 'negativo' | 'neutro'
    vendedor: string
}

const tiposDisponibles: { value: TipoInteraccion; label: string; icon: React.ElementType }[] = [
    { value: 'llamada',  label: 'Llamada',  icon: PhoneCall },
    { value: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
    { value: 'email',    label: 'Email',    icon: Mail },
    { value: 'reunion',  label: 'Reunión',  icon: Users },
    { value: 'visita',   label: 'Visita',   icon: Building2 },
    { value: 'nota',     label: 'Nota',     icon: NotebookPen },
    { value: 'cierre',   label: 'Cierre',   icon: Handshake },
]

// ─── Componente principal ─────────────────────────────────────────────────────

export const LeadDetailPanel = ({ lead, onClose, onUpdateLead }: LeadDetailPanelProps) => {
    const { can } = useAuth()
    const canUpdate = can('leads.update')
    const canAssign = can('leads.assign')

    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState<NuevaInteraccionForm>({
        tipo: 'llamada',
        titulo: '',
        descripcion: '',
        duracion: '',
        resultado: 'positivo',
        vendedor: lead.vendedor,
    })
    const [cambiandoEstado, setCambiandoEstado] = useState(false)
    const [cambiandoVendedor, setCambiandoVendedor] = useState(false)

    const estadoCfg = estadoConfig[lead.estado]
    const iniciales = lead.nombre.split(' ').map(n => n[0]).slice(0, 2).join('')
    const interacciones = lead.interacciones || []

    // ── Agregar interacción ──────────────────────────────────────────────────
    const handleAddInteraccion = async () => {
        if (!form.titulo.trim() || !form.descripcion.trim()) return

        const now = new Date()
        const payload = {
            tipo: form.tipo,
            titulo: form.titulo.trim(),
            descripcion: form.descripcion.trim(),
            fecha: now.toISOString().split('T')[0],
            hora: now.toTimeString().slice(0, 5),
            vendedor: form.vendedor,
            resultado: form.resultado,
            duracion: form.duracion || undefined,
        }

        try {
            const { data } = await crmApi.post<Interaccion>(`/leads/${lead.id}/interacciones`, payload)
            onUpdateLead({
                ...lead,
                interacciones: [...interacciones, data],
            })
            setForm({ tipo: 'llamada', titulo: '', descripcion: '', duracion: '', resultado: 'positivo', vendedor: lead.vendedor })
            setShowForm(false)
        } catch (error) {
            console.error('Error adding interaction:', error)
            alert('Error al guardar la interacción. Intente de nuevo.')
        }
    }

    // ── Cambiar estado del lead ───────────────────────────────────────────────
    const handleCambiarEstado = async (nuevoEstado: Lead['estado']) => {
        try {
            const { data } = await crmApi.patch<Lead>(`/leads/${lead.id}`, { estado: nuevoEstado })
            onUpdateLead(data)
            setCambiandoEstado(false)
        } catch (error) {
            console.error('Error changing lead state:', error)
            alert('No se pudo actualizar el estado del lead.')
        }
    }

    // ── Reasignar vendedor ────────────────────────────────────────────────────
    const handleCambiarVendedor = async (nuevoVendedor: string) => {
        try {
            const { data } = await crmApi.patch<Lead>(`/leads/${lead.id}`, { vendedor: nuevoVendedor })
            onUpdateLead(data)
            setCambiandoVendedor(false)
        } catch (error: any) {
            console.error('Error assigning vendor:', error)
            if (error.response?.status === 403) {
                alert('No tienes permiso para reasignar este lead. Solo los administradores pueden reasignar prospectos.')
            } else {
                alert('Ocurrió un error al reasignar el lead.')
            }
        }
    }

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40"
                onClick={onClose}
            />

            {/* Panel deslizable */}
            <div className="fixed inset-y-0 right-0 w-full sm:w-[560px] bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">

                {/* ── Header del panel ───────────────────────────────────────── */}
                <div className="bg-gradient-to-r from-[#0d1b3e] to-blue-900 p-5 shrink-0">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-amber-400/20 border-2 border-amber-400/40 flex items-center justify-center shrink-0">
                                <span className="text-base font-bold text-amber-400">{iniciales}</span>
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-lg leading-tight">{lead.nombre}</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    {/* Badge de estado con dropdown */}
                                    <div className="relative">
                                        {canUpdate ? (
                                            <button
                                                onClick={() => setCambiandoEstado(!cambiandoEstado)}
                                                className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${estadoCfg.className} bg-white/90 hover:bg-white transition-colors`}
                                            >
                                                <div className={`w-1.5 h-1.5 rounded-full ${estadoCfg.dot}`} />
                                                {lead.estado}
                                                <ChevronDown size={10} />
                                            </button>
                                        ) : (
                                            <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${estadoCfg.className} bg-white/90`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${estadoCfg.dot}`} />
                                                {lead.estado}
                                            </div>
                                        )}
                                        {canUpdate && cambiandoEstado && (
                                            <div className="absolute top-full left-0 mt-1.5 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-10 min-w-[140px]">
                                                {(Object.keys(estadoConfig) as Lead['estado'][]).map((e) => {
                                                    const cfg = estadoConfig[e]
                                                    return (
                                                        <button
                                                            key={e}
                                                            onClick={() => handleCambiarEstado(e)}
                                                            className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 transition-colors ${lead.estado === e ? 'font-bold' : ''}`}
                                                        >
                                                            <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                                                            {cfg.label}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-white/40 text-xs">{lead.fuente}</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Info rápida */}
                    <div className="grid grid-cols-2 gap-2 mt-4">
                        {[
                            { icon: Mail, value: lead.email },
                            { icon: Phone, value: lead.telefono },
                            { icon: Building2, value: lead.proyecto + (lead.propiedad ? ` - ${lead.propiedad}` : '') },
                            { icon: DollarSign, value: lead.presupuesto },
                        ].map(({ icon: Icon, value }, idx) => (
                            <div key={idx} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                                <Icon size={13} className="text-amber-400 shrink-0" />
                                <span className="text-white/80 text-xs truncate" title={value}>{value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Cuerpo scrolleable ─────────────────────────────────────── */}
                <div className="flex-1 overflow-y-auto">

                    {/* Vendedor + acciones */}
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-950 to-blue-800 flex items-center justify-center">
                                <User size={14} className="text-amber-400" />
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Vendedor asignado</p>
                                <div className="relative">
                                    {canAssign ? (
                                        <button
                                            onClick={() => setCambiandoVendedor(!cambiandoVendedor)}
                                            className="flex items-center gap-1 text-sm font-semibold text-gray-800 hover:text-blue-950 transition-colors"
                                        >
                                            {lead.vendedor}
                                            <ChevronDown size={13} className="text-gray-400" />
                                        </button>
                                    ) : (
                                        <span className="text-sm font-semibold text-gray-800">
                                            {lead.vendedor}
                                        </span>
                                    )}
                                    {canAssign && cambiandoVendedor && (
                                        <div className="absolute top-full left-0 mt-1.5 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-10 min-w-[180px]">
                                            {vendedores.map((v) => (
                                                <button
                                                    key={v}
                                                    onClick={() => handleCambiarVendedor(v)}
                                                    className={`w-full text-left px-3 py-2.5 text-xs hover:bg-gray-50 transition-colors ${lead.vendedor === v ? 'font-bold text-blue-950' : 'text-gray-700'}`}
                                                >
                                                    {v}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-400">
                            <CalendarDays size={13} />
                            <span>Ingresó {new Date(lead.fecha).toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                    </div>

                    {/* Notas del lead */}
                    {lead.notas && (
                        <div className="mx-5 mt-4 p-3.5 bg-amber-50 border border-amber-100 rounded-xl flex gap-2.5">
                            <Info size={14} className="text-amber-500 shrink-0 mt-0.5" />
                            <p className="text-xs text-amber-800 leading-relaxed">{lead.notas}</p>
                        </div>
                    )}

                    {/* ── Timeline de interacciones ──────────────────────────── */}
                    <div className="px-5 py-4">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <FileText size={16} className="text-gray-400" />
                                <h3 className="text-sm font-bold text-gray-800">
                                    Historial de contacto
                                </h3>
                                <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                    {interacciones.length}
                                </span>
                            </div>
                            {canUpdate && (
                                <button
                                    onClick={() => setShowForm(!showForm)}
                                    className="flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0d1b3e] hover:bg-blue-950 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                    <Plus size={13} />
                                    Registrar
                                </button>
                            )}
                        </div>

                        {/* Formulario inline */}
                        {showForm && (
                            <div className="mb-5 bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
                                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">Nueva interacción</p>

                                {/* Tipo */}
                                <div className="flex gap-2 flex-wrap">
                                    {tiposDisponibles.map(({ value, label, icon: Icon }) => (
                                        <button
                                            key={value}
                                            onClick={() => setForm(f => ({ ...f, tipo: value }))}
                                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                                form.tipo === value
                                                    ? 'bg-[#0d1b3e] text-white border-[#0d1b3e]'
                                                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <Icon size={12} />
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                {/* Título */}
                                <input
                                    type="text"
                                    placeholder="Título breve de la interacción..."
                                    value={form.titulo}
                                    onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
                                    className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                />

                                {/* Descripción */}
                                <textarea
                                    rows={3}
                                    placeholder="Describe qué pasó en esta interacción, qué dijo el cliente, próximos pasos..."
                                    value={form.descripcion}
                                    onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))}
                                    className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20 resize-none"
                                />

                                {/* Fila inferior */}
                                <div className="flex gap-3 items-end">
                                    <div className="flex-1">
                                        <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Resultado</label>
                                        <div className="flex gap-2 mt-1">
                                            {(['positivo', 'neutro', 'negativo'] as const).map(r => (
                                                <button
                                                    key={r}
                                                    onClick={() => setForm(f => ({ ...f, resultado: r }))}
                                                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${
                                                        form.resultado === r
                                                            ? r === 'positivo' ? 'bg-emerald-500 text-white border-emerald-500'
                                                            : r === 'negativo' ? 'bg-red-400 text-white border-red-400'
                                                            : 'bg-gray-500 text-white border-gray-500'
                                                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                                    }`}
                                                >
                                                    {r}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="w-24">
                                        <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Duración</label>
                                        <input
                                            type="text"
                                            placeholder="ej. 15 min"
                                            value={form.duracion}
                                            onChange={e => setForm(f => ({ ...f, duracion: e.target.value }))}
                                            className="w-full mt-1 px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-950/20"
                                        />
                                    </div>
                                </div>

                                {/* Acciones */}
                                <div className="flex justify-end gap-2 pt-1">
                                    <button
                                        onClick={() => setShowForm(false)}
                                        className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleAddInteraccion}
                                        disabled={!form.titulo.trim() || !form.descripcion.trim()}
                                        className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0d1b3e] hover:bg-blue-950 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        <Send size={12} />
                                        Guardar
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Timeline */}
                        {interacciones.length === 0 ? (
                            <div className="flex flex-col items-center py-10 text-gray-400">
                                <MessageSquare size={32} className="opacity-30 mb-2" />
                                <p className="text-sm">Sin interacciones registradas</p>
                                <button
                                    onClick={() => setShowForm(true)}
                                    className="mt-3 text-xs text-blue-950 font-semibold underline underline-offset-2"
                                >
                                    Registrar la primera
                                </button>
                            </div>
                        ) : (
                            <div className="relative">
                                {/* Línea vertical */}
                                <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />

                                <div className="space-y-5">
                                    {[...interacciones].reverse().map((item, idx) => {
                                        const cfg = tipoInteraccionConfig[item.tipo]
                                        const Icon = tipoIcono[item.tipo]
                                        const isFirst = idx === 0

                                        return (
                                            <div key={item.id} className="relative flex gap-4">
                                                {/* Ícono en la línea */}
                                                <div className={`relative z-10 w-8 h-8 rounded-full border-2 ${cfg.border} ${cfg.bg} flex items-center justify-center shrink-0`}>
                                                    <Icon size={14} className={cfg.color} />
                                                </div>

                                                {/* Contenido */}
                                                <div className={`flex-1 pb-1 ${isFirst ? 'opacity-100' : 'opacity-90'}`}>
                                                    <div className="bg-white border border-gray-100 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-shadow">
                                                        {/* Header de la entrada */}
                                                        <div className="flex items-start justify-between gap-2 mb-2">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                                                                        {cfg.label}
                                                                    </span>
                                                                    {item.resultado && resultadoIcono[item.resultado]}
                                                                </div>
                                                                <p className="text-sm font-semibold text-gray-800 mt-1.5">{item.titulo}</p>
                                                            </div>
                                                            <div className="text-right shrink-0">
                                                                <div className="flex items-center gap-1 text-[11px] text-gray-400">
                                                                    <CalendarDays size={10} />
                                                                    {new Date(item.fecha).toLocaleDateString('es-HN', { day: '2-digit', month: 'short' })}
                                                                </div>
                                                                <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                                                                    <Clock size={10} />
                                                                    {item.hora}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Descripción */}
                                                        <p className="text-xs text-gray-600 leading-relaxed">{item.descripcion}</p>

                                                        {/* Footer */}
                                                        <div className="flex items-center gap-3 mt-2.5 pt-2.5 border-t border-gray-50">
                                                            <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                                                <Tag size={10} />
                                                                <span>{item.vendedor}</span>
                                                            </div>
                                                            {item.duracion && (
                                                                <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                                                                    <Clock size={10} />
                                                                    <span>{item.duracion}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default LeadDetailPanel
