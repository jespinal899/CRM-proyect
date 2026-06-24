import * as bcrypt from 'bcrypt';

interface SeedProduct {
    description: string;
    images: string[];
    stock: number;
    price: number;
    sizes: ValidSizes[];
    slug: string;
    tags: string[];
    title: string;
    type: ValidTypes;
    gender: 'men'|'women'|'kid'|'unisex'
}

type ValidSizes = 'XS'|'S'|'M'|'L'|'XL'|'XXL'|'XXXL';
type ValidTypes = 'shirts'|'pants'|'hoodies'|'hats';

interface SeedUser {
    email:    string;
    fullName: string;
    password: string;
    roles:     string[];
}


interface SeedProject {
    nombre: string;
    descripcion: string;
    ubicacion: string;
    tipo: string;
    unidadesTotal: number;
    unidadesDisponibles: number;
    progreso: number;
    estado: string;
    precioDesde: string;
    color: string;
    inicioObra: string;
    entregaEstimada: string;
    amenidades: string[];
    imagen?: string;
}

interface SeedArte {
    nombre: string;
    proyecto: string;
    categoria: string;
    tipoArchivo: string;
    previewUrl: string;
    fileUrl: string;
    tamaño: string;
    dimensiones?: string;
    subidoPor: string;
    descripcion?: string;
    etiquetas: string[];
    colorPlaceholder: string;
}

interface SeedInteraccion {
    tipo: string;
    titulo: string;
    descripcion: string;
    fecha: string;
    hora: string;
    vendedor: string;
    resultado?: string;
    duracion?: string;
}

interface SeedLead {
    nombre: string;
    email: string;
    telefono: string;
    proyecto: string;
    propiedad?: string;
    estado: string;
    fecha: string;
    vendedor: string;
    fuente: string;
    presupuesto: string;
    notas?: string;
    interacciones: SeedInteraccion[];
}

interface SeedData {
    users: SeedUser[];
    products: SeedProduct[];
    projects: SeedProject[];
    artes: SeedArte[];
    leads: SeedLead[];
}


export const initialData: SeedData = {

    projects: [
        {
            nombre: 'Torre Esmeralda',
            descripcion: 'Desarrollo vertical premium con amenidades de lujo en zona exclusiva.',
            ubicacion: 'Colonia Trejo, San Pedro Sula',
            tipo: 'Departamentos',
            unidadesTotal: 120,
            unidadesDisponibles: 34,
            progreso: 72,
            estado: 'En Construcción',
            precioDesde: '$150,000',
            color: 'from-emerald-600 to-teal-700',
            inicioObra: 'Enero 2024',
            entregaEstimada: 'Dic 2025',
            amenidades: ['Alberca', 'Gimnasio', 'Roof Garden', 'Coworking', 'Lobby con seguridad 24/7'],
            imagen: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
        },
        {
            nombre: 'Proyecto Arboleda',
            descripcion: 'Casas con amplios jardines en fraccionamiento privado con seguridad 24/7.',
            ubicacion: 'Colonia Lomas del Guijarro, Tegucigalpa',
            tipo: 'Casas',
            unidadesTotal: 48,
            unidadesDisponibles: 12,
            progreso: 90,
            estado: 'En Construcción',
            precioDesde: '$220,000',
            color: 'from-green-600 to-lime-700',
            inicioObra: 'Mar 2023',
            entregaEstimada: 'Mar 2025',
            amenidades: ['Parque central', 'Casa club', 'Seguridad 24/7', 'Área de juegos'],
            imagen: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
        },
        {
            nombre: 'Proyecto Mirador',
            descripcion: 'Departamentos con vista panorámica y diseño arquitectónico contemporáneo.',
            ubicacion: 'West End, Roatán',
            tipo: 'Departamentos',
            unidadesTotal: 80,
            unidadesDisponibles: 80,
            progreso: 15,
            estado: 'En Preventa',
            precioDesde: '$95,000',
            color: 'from-blue-600 to-indigo-700',
            inicioObra: 'Jun 2025',
            entregaEstimada: 'Jun 2027',
            amenidades: ['Terraza mirador', 'Gimnasio', 'Salón de eventos', 'Pet friendly'],
            imagen: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
        },
        {
            nombre: 'Cumbres Residencial',
            descripcion: 'Residencias de alto standing con alberca privada y acabados de lujo.',
            ubicacion: 'Roatán, Islas de la Bahía',
            tipo: 'Residencias',
            unidadesTotal: 24,
            unidadesDisponibles: 0,
            progreso: 100,
            estado: 'Entregado',
            precioDesde: '$350,000',
            color: 'from-amber-500 to-orange-600',
            inicioObra: 'Ene 2022',
            entregaEstimada: 'Dic 2023',
            amenidades: ['Alberca privada', 'Cine privado', 'Cuarto de servicio', 'Cochera triple'],
            imagen: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80',
        },
        {
            nombre: 'Plaza Montero',
            descripcion: 'Locales comerciales en ubicación estratégica de alto tráfico peatonal.',
            ubicacion: 'Centro Histórico, Tegucigalpa',
            tipo: 'Comercial',
            unidadesTotal: 36,
            unidadesDisponibles: 9,
            progreso: 55,
            estado: 'En Construcción',
            precioDesde: '$65,000',
            color: 'from-purple-600 to-violet-700',
            inicioObra: 'Sep 2024',
            entregaEstimada: 'Sep 2026',
            amenidades: ['Estacionamiento', 'CCTV', 'Acceso universal', 'Fibra óptica'],
            imagen: 'https://images.unsplash.com/photo-1555636222-cae831e670b3?auto=format&fit=crop&w=800&q=80',
        },
        {
            nombre: 'Bosque Alto',
            descripcion: 'Townhouses en entorno natural rodeado de áreas verdes y senderos.',
            ubicacion: 'Valle de Ángeles, Francisco Morazán',
            tipo: 'Townhouses',
            unidadesTotal: 60,
            unidadesDisponibles: 60,
            progreso: 5,
            estado: 'En Preventa',
            precioDesde: '$165,000',
            color: 'from-rose-600 to-pink-700',
            inicioObra: 'Nov 2025',
            entregaEstimada: 'Nov 2027',
            amenidades: ['Senderos', 'Área verde 3,000 m²', 'Casa club', 'Dog park'],
            imagen: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
        },
    ],

    users: [
        {
            email: 'test1@google.com',
            fullName: 'Test One',
            password: bcrypt.hashSync( 'Abc123', 10 ),
            roles: ['admin']
        },
        {
            email: 'test2@google.com',
            fullName: 'Test Two',
            password: bcrypt.hashSync( 'Abc123', 10 ),
            roles: ['user','super']
        }
    ],

        products: [
        {
            description: JSON.stringify({
                proyecto: "Torre Esmeralda",
                tipo: "Departamento",
                estado: "Disponible",
                m2: 90,
                recamaras: 2,
                banos: 2,
                ubicacion: "Piso 3, Depto 301",
                nivel: 3,
                color: "from-emerald-500 to-teal-600",
                descripcion: "Departamento de lujo con excelente iluminación natural y acabados de mármol."
            }),
            images: ['1740176-00-A_0_2000.jpg'],
            stock: 1,
            price: 3200000,
            sizes: ['M'],
            slug: "depto_301_torre_esmeralda",
            type: "shirts",
            tags: ["departamento", "esmeralda"],
            title: "Torre Esmeralda 301",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Torre Esmeralda",
                tipo: "Departamento",
                estado: "Disponible",
                m2: 120,
                recamaras: 3,
                banos: 3,
                ubicacion: "Piso 5, Depto 504",
                nivel: 5,
                color: "from-emerald-500 to-teal-600",
                descripcion: "Amplio departamento familiar con balcón y bodega de almacenamiento."
            }),
            images: ['1740507-00-A_0_2000.jpg'],
            stock: 1,
            price: 4500000,
            sizes: ['M'],
            slug: "depto_504_torre_esmeralda",
            type: "shirts",
            tags: ["departamento", "esmeralda"],
            title: "Torre Esmeralda 504",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Torre Esmeralda",
                tipo: "Departamento",
                estado: "Reservado",
                m2: 210,
                recamaras: 3,
                banos: 4,
                ubicacion: "Piso 12, Penthouse 1201",
                nivel: 12,
                color: "from-emerald-500 to-teal-600",
                descripcion: "Espectacular Penthouse con terraza privada de 50m2 y vistas panorámicas de toda la ciudad."
            }),
            images: ['1740250-00-A_0_2000.jpg'],
            stock: 1,
            price: 8900000,
            sizes: ['L'],
            slug: "penthouse_1201_torre_esmeralda",
            type: "shirts",
            tags: ["penthouse", "esmeralda"],
            title: "Torre Esmeralda PH 1201",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Proyecto Arboleda",
                tipo: "Casa",
                estado: "Disponible",
                m2: 160,
                recamaras: 3,
                banos: 3,
                ubicacion: "Lote 15, Calle Roble",
                color: "from-green-500 to-lime-600",
                descripcion: "Moderna casa club con patio trasero, cochera techada para dos autos y cocina equipada."
            }),
            images: ['1740280-00-A_0_2000.jpg'],
            stock: 1,
            price: 4200000,
            sizes: ['M'],
            slug: "casa_lote_15_arboleda",
            type: "shirts",
            tags: ["casa", "arboleda"],
            title: "Arboleda Lote 15 - Modelo A",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Proyecto Arboleda",
                tipo: "Casa",
                estado: "Vendido",
                m2: 200,
                recamaras: 4,
                banos: 4,
                ubicacion: "Lote 22, Calle Encino",
                color: "from-green-500 to-lime-600",
                descripcion: "Residencia con acabados premium, jardín de 80 m2 y estudio o cuarto de TV en planta baja."
            }),
            images: ['1741416-00-A_0_2000.jpg'],
            stock: 1,
            price: 5300000,
            sizes: ['L'],
            slug: "casa_lote_22_arboleda",
            type: "shirts",
            tags: ["casa", "arboleda"],
            title: "Arboleda Lote 22 - Modelo B",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Proyecto Mirador",
                tipo: "Departamento",
                estado: "Disponible",
                m2: 85,
                recamaras: 2,
                banos: 2,
                ubicacion: "Torre A, Depto 201",
                nivel: 2,
                color: "from-blue-500 to-indigo-700",
                descripcion: "Departamento acogedor en preventa con amenidades como alberca infinita y gimnasio."
            }),
            images: ['7654393-00-A_2_2000.jpg'],
            stock: 1,
            price: 2450000,
            sizes: ['M'],
            slug: "depto_201_proyecto_mirador",
            type: "shirts",
            tags: ["departamento", "mirador"],
            title: "Mirador Torre A - 201",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Cumbres Residencial",
                tipo: "Residencia",
                estado: "Vendido",
                m2: 350,
                recamaras: 4,
                banos: 5,
                ubicacion: "Cumbres Residencial Lote 3",
                color: "from-amber-500 to-orange-600",
                descripcion: "Residencia exclusiva de lujo con alberca privada, cine en casa y paneles solares instalados."
            }),
            images: ['1703767-00-A_0_2000.jpg'],
            stock: 1,
            price: 9800000,
            sizes: ['XL'],
            slug: "residencia_lote_3_cumbres",
            type: "shirts",
            tags: ["residencia", "cumbres"],
            title: "Cumbres Residencial Lote 3",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Plaza Montero",
                tipo: "Local",
                estado: "Vendido",
                m2: 45,
                recamaras: 0,
                banos: 1,
                ubicacion: "Planta Baja, Local 3",
                nivel: 1,
                color: "from-purple-600 to-violet-700",
                descripcion: "Local comercial estratégico en esquina de alto tráfico peatonal ideal para franquicia."
            }),
            images: ['1700280-00-A_0_2000.jpg'],
            stock: 1,
            price: 1350000,
            sizes: ['S'],
            slug: "local_3_plaza_montero",
            type: "shirts",
            tags: ["local", "montero"],
            title: "Plaza Montero PB Local 3",
            gender: "unisex"
        },
        {
            description: JSON.stringify({
                proyecto: "Bosque Alto",
                tipo: "Townhouse",
                estado: "Disponible",
                m2: 140,
                recamaras: 3,
                banos: 3,
                ubicacion: "Townhouse Núm. 12",
                color: "from-rose-600 to-pink-700",
                descripcion: "Elegante townhouse de 3 niveles rodeado de naturaleza con rooftop privado y asador."
            }),
            images: ['8764734-00-A_0_2000.jpg'],
            stock: 1,
            price: 3650000,
            sizes: ['M'],
            slug: "townhouse_12_bosque_alto",
            type: "shirts",
            tags: ["townhouse", "bosque_alto"],
            title: "Bosque Alto Townhouse 12",
            gender: "unisex"
        }
    ],
    artes: [
        {
            nombre: 'Post Instagram — Departamentos Vista Ciudad',
            proyecto: 'Torre Esmeralda',
            categoria: 'Instagram Post',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1080/10b981/ffffff?text=Torre+Esmeralda&font=roboto',
            fileUrl: 'https://placehold.co/1080x1080/10b981/ffffff?text=Torre+Esmeralda&font=roboto',
            tamaño: '2.1 MB',
            dimensiones: '1080×1080 px',
            subidoPor: 'Admin Marketing',
            descripcion: 'Post cuadrado para Instagram mostrando la vista panorámica desde los departamentos en pisos altos.',
            etiquetas: ['departamentos', 'vista', 'lujo', 'junio2025'],
            colorPlaceholder: 'from-emerald-500 to-teal-600',
        },
        {
            nombre: 'Story — Amenidades Torre Esmeralda',
            proyecto: 'Torre Esmeralda',
            categoria: 'Instagram Story',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1920/059669/ffffff?text=Story+Amenidades&font=roboto',
            fileUrl: 'https://placehold.co/1080x1920/059669/ffffff?text=Story+Amenidades&font=roboto',
            tamaño: '1.8 MB',
            dimensiones: '1080×1920 px',
            subidoPor: 'Admin Marketing',
            descripcion: 'Story vertical mostrando el rooftop, gimnasio y área de coworking del proyecto.',
            etiquetas: ['amenidades', 'story', 'junio2025'],
            colorPlaceholder: 'from-teal-500 to-emerald-700',
        },
        {
            nombre: 'Banner Facebook — Preventa Torre Esmeralda',
            proyecto: 'Torre Esmeralda',
            categoria: 'Facebook Banner',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1200x628/047857/ffffff?text=Facebook+Banner&font=roboto',
            fileUrl: 'https://placehold.co/1200x628/047857/ffffff?text=Facebook+Banner&font=roboto',
            tamaño: '3.4 MB',
            dimensiones: '1200×628 px',
            subidoPor: 'Admin Marketing',
            descripcion: 'Banner para campaña de Facebook Ads con precio "desde $150,000 USD".',
            etiquetas: ['facebook', 'ads', 'precio', 'junio2025'],
            colorPlaceholder: 'from-emerald-600 to-teal-800',
        },
        {
            nombre: 'Brochure Digital — Torre Esmeralda',
            proyecto: 'Torre Esmeralda',
            categoria: 'Brochure',
            tipoArchivo: 'pdf',
            previewUrl: 'https://placehold.co/800x600/065f46/ffffff?text=Brochure+PDF&font=roboto',
            fileUrl: 'https://placehold.co/800x600/065f46/ffffff?text=Brochure+PDF&font=roboto',
            tamaño: '8.2 MB',
            dimensiones: '12 páginas',
            subidoPor: 'Admin Marketing',
            descripcion: 'Brochure completo con planos, amenidades, tabla de precios y información del desarrollador.',
            etiquetas: ['brochure', 'pdf', 'planos', 'precios'],
            colorPlaceholder: 'from-emerald-700 to-green-900',
        },
        {
            nombre: 'Post — Casas con Jardín Arboleda',
            proyecto: 'Proyecto Arboleda',
            categoria: 'Instagram Post',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1080/16a34a/ffffff?text=Arboleda+Casa&font=roboto',
            fileUrl: 'https://placehold.co/1080x1080/16a34a/ffffff?text=Arboleda+Casa&font=roboto',
            tamaño: '2.4 MB',
            dimensiones: '1080×1080 px',
            subidoPor: 'Carlos Méndez',
            descripcion: 'Post destacando el jardín privado de 80 m² de las casas modelo B.',
            etiquetas: ['casas', 'jardín', 'arboleda', 'junio2025'],
            colorPlaceholder: 'from-green-500 to-lime-600',
        },
        {
            nombre: 'Plano Planta Baja — Casa Modelo B',
            proyecto: 'Proyecto Arboleda',
            categoria: 'Plano',
            tipoArchivo: 'pdf',
            previewUrl: 'https://placehold.co/1200x900/15803d/ffffff?text=Plano+Modelo+B&font=roboto',
            fileUrl: 'https://placehold.co/1200x900/15803d/ffffff?text=Plano+Modelo+B&font=roboto',
            tamaño: '4.1 MB',
            dimensiones: '1:100 escala',
            subidoPor: 'Admin Marketing',
            descripcion: 'Plano arquitectónico de planta baja y alta de Casa Modelo B con medidas.',
            etiquetas: ['plano', 'arquitectura', 'modelo-b'],
            colorPlaceholder: 'from-lime-600 to-green-800',
        },
        {
            nombre: 'WhatsApp — Promoción Julio Arboleda',
            proyecto: 'Proyecto Arboleda',
            categoria: 'WhatsApp',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/800x800/4ade80/ffffff?text=WhatsApp+Promo&font=roboto',
            fileUrl: 'https://placehold.co/800x800/4ade80/ffffff?text=WhatsApp+Promo&font=roboto',
            tamaño: '0.9 MB',
            dimensiones: '800×800 px',
            subidoPor: 'Ana Rodríguez',
            descripcion: 'Arte optimizado para difusión por WhatsApp con la promoción de julio: 5% de descuento en enganche.',
            etiquetas: ['whatsapp', 'promo', 'descuento', 'julio2025'],
            colorPlaceholder: 'from-green-400 to-emerald-600',
        },
        {
            nombre: 'Lanzamiento Preventa — Proyecto Mirador',
            proyecto: 'Proyecto Mirador',
            categoria: 'Instagram Post',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1080/2563eb/ffffff?text=Mirador+Preventa&font=roboto',
            fileUrl: 'https://placehold.co/1080x1080/2563eb/ffffff?text=Mirador+Preventa&font=roboto',
            tamaño: '3.0 MB',
            dimensiones: '1080×1080 px',
            subidoPor: 'Admin Marketing',
            descripcion: 'Arte de lanzamiento oficial para la preventa de Proyecto Mirador. Precios especiales.',
            etiquetas: ['lanzamiento', 'preventa', 'mirador', 'junio2025'],
            colorPlaceholder: 'from-blue-500 to-indigo-700',
        },
        {
            nombre: 'Google Display — Departamentos Mirador',
            proyecto: 'Proyecto Mirador',
            categoria: 'Google Display',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/728x90/1d4ed8/ffffff?text=Google+Display&font=roboto',
            fileUrl: 'https://placehold.co/728x90/1d4ed8/ffffff?text=Google+Display&font=roboto',
            tamaño: '0.4 MB',
            dimensiones: '728×90 px (leaderboard)',
            subidoPor: 'Admin Marketing',
            descripcion: 'Banner leaderboard para campaña de Google Display Network.',
            etiquetas: ['google', 'ads', 'display', 'banner'],
            colorPlaceholder: 'from-indigo-500 to-blue-700',
        },
        {
            nombre: 'Video Presentación — Proyecto Mirador',
            proyecto: 'Proyecto Mirador',
            categoria: 'Video',
            tipoArchivo: 'video',
            previewUrl: 'https://placehold.co/1920x1080/3730a3/ffffff?text=Video+Mirador&font=roboto',
            fileUrl: 'https://placehold.co/1920x1080/3730a3/ffffff?text=Video+Mirador&font=roboto',
            tamaño: '145 MB',
            dimensiones: '1920×1080 px · 2:30 min',
            subidoPor: 'Admin Marketing',
            descripcion: 'Video corporativo de presentación del proyecto con drone shots de la ubicación y renders 3D.',
            etiquetas: ['video', 'presentacion', 'drone', 'renders'],
            colorPlaceholder: 'from-blue-700 to-violet-800',
        },
        {
            nombre: 'Post — Locales Comerciales Disponibles',
            proyecto: 'Plaza Montero',
            categoria: 'Instagram Post',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1080/7c3aed/ffffff?text=Plaza+Montero&font=roboto',
            fileUrl: 'https://placehold.co/1080x1080/7c3aed/ffffff?text=Plaza+Montero&font=roboto',
            tamaño: '1.7 MB',
            dimensiones: '1080×1080 px',
            subidoPor: 'María López',
            descripcion: 'Post mostrando locales comerciales disponibles en Plaza Montero, centro histórico.',
            etiquetas: ['locales', 'comercial', 'centro', 'disponible'],
            colorPlaceholder: 'from-purple-500 to-violet-700',
        },
        {
            nombre: 'Brochure — Plaza Montero Comercial',
            proyecto: 'Plaza Montero',
            categoria: 'Brochure',
            tipoArchivo: 'pdf',
            previewUrl: 'https://placehold.co/800x600/6d28d9/ffffff?text=Brochure+Montero&font=roboto',
            fileUrl: 'https://placehold.co/800x600/6d28d9/ffffff?text=Brochure+Montero&font=roboto',
            tamaño: '5.8 MB',
            dimensiones: '8 páginas',
            subidoPor: 'Admin Marketing',
            descripcion: 'Brochure para inversionistas comerciales con análisis de tráfico peatonal y tabla de precios por m².',
            etiquetas: ['brochure', 'inversionistas', 'comercial'],
            colorPlaceholder: 'from-violet-600 to-purple-900',
        },
        {
            nombre: 'Story — Naturaleza & Vida en Bosque Alto',
            proyecto: 'Bosque Alto',
            categoria: 'Instagram Story',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1920/e11d48/ffffff?text=Bosque+Alto+Story&font=roboto',
            fileUrl: 'https://placehold.co/1080x1920/e11d48/ffffff?text=Bosque+Alto+Story&font=roboto',
            tamaño: '2.2 MB',
            dimensiones: '1080×1920 px',
            subidoPor: 'Admin Marketing',
            descripcion: 'Story con imágenes de las áreas verdes, senderos y la vista al bosque desde los townhouses.',
            etiquetas: ['naturaleza', 'townhouse', 'bosque', 'story'],
            colorPlaceholder: 'from-rose-500 to-pink-700',
        },
        {
            nombre: 'Facebook — Townhouses Bosque Alto',
            proyecto: 'Bosque Alto',
            categoria: 'Facebook Banner',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1200x628/be185d/ffffff?text=Facebook+Bosque&font=roboto',
            fileUrl: 'https://placehold.co/1200x628/be185d/ffffff?text=Facebook+Bosque&font=roboto',
            tamaño: '2.9 MB',
            dimensiones: '1200×628 px',
            subidoPor: 'Ana Rodríguez',
            descripcion: 'Banner para Facebook Ads enfocado en familia joven buscando primera casa con áreas verdes.',
            etiquetas: ['facebook', 'familia', 'townhouse', 'junio2025'],
            colorPlaceholder: 'from-pink-500 to-rose-700',
        },
        {
            nombre: 'Post Premium — Residencias de Lujo',
            proyecto: 'Cumbres Residencial',
            categoria: 'Instagram Post',
            tipoArchivo: 'imagen',
            previewUrl: 'https://placehold.co/1080x1080/d97706/ffffff?text=Cumbres+Premium&font=roboto',
            fileUrl: 'https://placehold.co/1080x1080/d97706/ffffff?text=Cumbres+Premium&font=roboto',
            tamaño: '4.1 MB',
            dimensiones: '1080×1080 px',
            subidoPor: 'Admin Marketing',
            descripcion: 'Post de alta gama para Instagram mostrando la alberca privada y áreas de lujo de las residencias.',
            etiquetas: ['lujo', 'premium', 'residencia', 'alberca'],
            colorPlaceholder: 'from-amber-500 to-orange-700',
        },
    ],
        leads: [
        {
            nombre: 'Roberto Garza',
            email: 'rgarza@gmail.com',
            telefono: '33-1234-5678',
            proyecto: 'Torre Esmeralda',
            propiedad: 'Torre Esmeralda 301',
            estado: 'Nuevo',
            fecha: '2025-06-18',
            vendedor: 'Carlos Méndez',
            fuente: 'Facebook Ads',
            presupuesto: '$150,000 - $200,000',
            notas: 'Cliente interesado en departamentos de 3 recámaras en pisos altos. Familia de 4 personas.',
            interacciones: [
                {
                    tipo: 'llamada',
                    titulo: 'Primer contacto telefónico',
                    descripcion: 'Llamé al cliente desde el anuncio de Facebook. Mostró interés en Torre Esmeralda, preguntó específicamente por departamentos en pisos altos con vista a la ciudad. Mencionó que busca para inversión y uso propio.',
                    fecha: '2025-06-18',
                    hora: '10:30',
                    vendedor: 'Carlos Méndez',
                    resultado: 'positivo',
                    duracion: '12 min',
                },
            ],
        },
        {
            nombre: 'Sofía Ramírez',
            email: 'sofia.r@hotmail.com',
            telefono: '33-9876-5432',
            proyecto: 'Proyecto Arboleda',
            propiedad: 'Arboleda Lote 15 - Modelo A',
            estado: 'Seguimiento',
            fecha: '2025-06-15',
            vendedor: 'Ana Rodríguez',
            fuente: 'Referido',
            presupuesto: '$200,000 - $250,000',
            notas: 'La refirió su hermana que compró en Cumbres. Quiere casa con jardín grande para sus mascotas.',
            interacciones: [
                {
                    tipo: 'whatsapp',
                    titulo: 'Primer mensaje por referido',
                    descripcion: 'La clienta me escribió por WhatsApp diciendo que su hermana Carmen (cliente anterior) le recomendó el proyecto. Le envié el brochure digital de Arboleda.',
                    fecha: '2025-06-15',
                    hora: '09:15',
                    vendedor: 'Ana Rodríguez',
                    resultado: 'positivo',
                },
                {
                    tipo: 'llamada',
                    titulo: 'Llamada de seguimiento',
                    descripcion: 'Hablamos sobre los modelos de casa disponibles. Le interesa Casa Modelo B con jardín de 120 m². Pidió agendar visita al desarrollo para la próxima semana.',
                    fecha: '2025-06-16',
                    hora: '11:00',
                    vendedor: 'Ana Rodríguez',
                    resultado: 'positivo',
                    duracion: '18 min',
                },
                {
                    tipo: 'email',
                    titulo: 'Envío de cotización formal',
                    descripcion: 'Le envié cotización con los 3 modelos disponibles, tabla de precios, planes de financiamiento y tabla de pagos. Solicitó tiempo para revisarla con su esposo.',
                    fecha: '2025-06-17',
                    hora: '14:30',
                    vendedor: 'Ana Rodríguez',
                    resultado: 'neutro',
                },
            ],
        },
        {
            nombre: 'Miguel Ángel Torres',
            email: 'mtorres@empresa.com',
            telefono: '33-5555-1234',
            proyecto: 'Proyecto Mirador',
            propiedad: 'Mirador Torre A - 201',
            estado: 'Seguimiento',
            fecha: '2025-06-12',
            vendedor: 'Luis Torres',
            fuente: 'Portal Inmobiliario',
            presupuesto: '$100,000 - $150,000',
            notas: 'Inversionista con portafolio de propiedades. Busca ROI mínimo del 8% anual. Muy analítico.',
            interacciones: [
                {
                    tipo: 'llamada',
                    titulo: 'Llamada desde portal inmobiliario',
                    descripcion: 'El cliente llenó el formulario del portal. Lo llamé al día siguiente. Perfil inversionista claro, ya tiene 3 propiedades en renta. Quiere análisis de rentabilidad del proyecto.',
                    fecha: '2025-06-12',
                    hora: '16:00',
                    vendedor: 'Luis Torres',
                    resultado: 'positivo',
                    duracion: '25 min',
                },
                {
                    tipo: 'email',
                    titulo: 'Envío de análisis de inversión',
                    descripcion: 'Le preparé un documento con proyección de plusvalía histórica de la zona, estimado de renta mensual, ROI proyectado a 5 y 10 años, y comparativo con otras zonas de Tegucigalpa.',
                    fecha: '2025-06-14',
                    hora: '10:00',
                    vendedor: 'Luis Torres',
                    resultado: 'positivo',
                },
                {
                    tipo: 'reunion',
                    titulo: 'Reunión en oficina',
                    descripcion: 'Vino a la oficina con su contador. Revisamos el análisis juntos. Tiene preguntas sobre la escrituración y si podemos hacer preventas con contrato privado. Quedó de consultarlo con su asesor fiscal.',
                    fecha: '2025-06-17',
                    hora: '12:00',
                    vendedor: 'Luis Torres',
                    resultado: 'neutro',
                    duracion: '45 min',
                },
            ],
        },
        {
            nombre: 'Carmen Fuentes',
            email: 'cfuentes@gmail.com',
            telefono: '33-4444-9876',
            proyecto: 'Plaza Montero',
            propiedad: 'Plaza Montero PB Local 3',
            estado: 'Cerrado',
            fecha: '2025-06-10',
            vendedor: 'María López',
            fuente: 'Google Ads',
            presupuesto: '$60,000 - $90,000',
            notas: 'Compró Local 3. Paga de contado. Firma notaría el 30 de junio.',
            interacciones: [
                {
                    tipo: 'llamada',
                    titulo: 'Contacto desde Google Ads',
                    descripcion: 'La señora Carmen buscó locales comerciales en Tegucigalpa en Google. Tiene una franquicia de panadería y necesita espacio comercial en zona de tráfico. Le presentó Plaza Montero.',
                    fecha: '2025-06-10',
                    hora: '13:30',
                    vendedor: 'María López',
                    resultado: 'positivo',
                    duracion: '20 min',
                },
                {
                    tipo: 'visita',
                    titulo: 'Visita al desarrollo',
                    descripcion: 'Visita presencial a Plaza Montero. Le mostré el Local 3 (esquina, planta baja, 45 m²). Le encantó la ubicación y el flujo peatonal. Tiene dudas sobre el estacionamiento.',
                    fecha: '2025-06-12',
                    hora: '11:00',
                    vendedor: 'María López',
                    resultado: 'positivo',
                    duracion: '1.5 hrs',
                },
                {
                    tipo: 'nota',
                    titulo: 'Negociación de precio',
                    descripcion: 'Negoció una rebaja de $5,000 a cambio de pago de contado. Se aprobó internamente. Le confirmó la propuesta por WhatsApp.',
                    fecha: '2025-06-14',
                    hora: '17:00',
                    vendedor: 'María López',
                    resultado: 'positivo',
                },
                {
                    tipo: 'cierre',
                    titulo: '✅ Venta cerrada — Local 3',
                    descripcion: 'Se firmó contrato de promesa de compraventa. Pagó anticipo del 20% ($15,000). Notaría programada para el 30 de junio. ¡Venta concretada!',
                    fecha: '2025-06-16',
                    hora: '10:00',
                    vendedor: 'María López',
                    resultado: 'positivo',
                },
            ],
        },
        {
            nombre: 'Javier Morales',
            email: 'jmorales@outlook.com',
            telefono: '33-7777-4321',
            proyecto: 'Torre Esmeralda',
            propiedad: 'Torre Esmeralda 504',
            estado: 'Perdido',
            fecha: '2025-06-08',
            vendedor: 'Carlos Méndez',
            fuente: 'Facebook Ads',
            presupuesto: '$175,000 - $225,000',
            notas: 'Se fue con la competencia (Desarrolladora Valore). Dijo que el precio por m² era más alto que el mercado.',
            interacciones: [
                {
                    tipo: 'llamada',
                    titulo: 'Primer contacto',
                    descripcion: 'Llamada inicial de contacto desde campaña de Facebook. Mostró interés en Torre Esmeralda pero ya estaba comparando con otros dos proyectos de la competencia.',
                    fecha: '2025-06-08',
                    hora: '09:00',
                    vendedor: 'Carlos Méndez',
                    resultado: 'neutro',
                    duracion: '10 min',
                },
                {
                    tipo: 'email',
                    titulo: 'Envío de información y precios',
                    descripcion: 'Le mandé catálogo digital, precios actualizados y tabla comparativa de financiamientos disponibles.',
                    fecha: '2025-06-09',
                    hora: '10:00',
                    vendedor: 'Carlos Méndez',
                    resultado: 'neutro',
                },
                {
                    tipo: 'llamada',
                    titulo: 'Seguimiento — Sin respuesta favorable',
                    descripcion: 'El cliente mencionó que encontró un proyecto en Tegucigalpa a menor precio por m². Intenté destacar el valor diferencial de la ubicación y amenidades. No fue suficiente para convencerlo.',
                    fecha: '2025-06-11',
                    hora: '15:00',
                    vendedor: 'Carlos Méndez',
                    resultado: 'negativo',
                    duracion: '8 min',
                },
                {
                    tipo: 'nota',
                    titulo: '❌ Lead perdido — Fue con competencia',
                    descripcion: 'El cliente confirmó vía WhatsApp que firmó con Desarrolladora Valore. Motivo: precio por m² más competitivo. Lección: revisar estrategia de precio vs. competencia en zona de Tegucigalpa.',
                    fecha: '2025-06-13',
                    hora: '11:30',
                    vendedor: 'Carlos Méndez',
                    resultado: 'negativo',
                },
            ],
        },
        {
            nombre: 'Laura Vega',
            email: 'lvega@correo.com',
            telefono: '33-3333-5678',
            proyecto: 'Bosque Alto',
            propiedad: 'Bosque Alto Townhouse 12',
            estado: 'Nuevo',
            fecha: '2025-06-17',
            vendedor: 'Ana Rodríguez',
            fuente: 'Referido',
            presupuesto: '$150,000 - $175,000',
            notas: 'Joven pareja, primera compra. Necesita opciones de crédito hipotecario.',
            interacciones: [
                {
                    tipo: 'whatsapp',
                    titulo: 'Primer contacto por WhatsApp',
                    descripcion: 'Laura escribió por referido de una amiga. Busca townhouse para ella y su esposo (primera compra). Le envié información inicial de Bosque Alto y le comenté que mañana la llamo para darle más detalles.',
                    fecha: '2025-06-17',
                    hora: '18:45',
                    vendedor: 'Ana Rodríguez',
                    resultado: 'positivo',
                },
            ],
        },
        {
            nombre: 'Fernando Castillo',
            email: 'fcastillo@negocios.mx',
            telefono: '33-6666-8765',
            proyecto: 'Cumbres Residencial',
            propiedad: 'Cumbres Residencial Lote 3',
            estado: 'Seguimiento',
            fecha: '2025-06-14',
            vendedor: 'Luis Torres',
            fuente: 'Evento',
            presupuesto: '$300,000+',
            notas: 'Empresario. Lo conocí en el evento Expo Vivienda Honduras. Quiere una residencia de lujo como segunda casa.',
            interacciones: [
                {
                    tipo: 'reunion',
                    titulo: 'Contacto en Expo Vivienda Honduras',
                    descripcion: 'Conocí a Fernando en el stand de Aura Group. Mostró gran interés en Cumbres Residencial. Le di el brochure premium y quedamos en llamarle la siguiente semana.',
                    fecha: '2025-06-14',
                    hora: '13:00',
                    vendedor: 'Luis Torres',
                    resultado: 'positivo',
                    duracion: '20 min',
                },
                {
                    tipo: 'llamada',
                    titulo: 'Llamada post-evento',
                    descripcion: 'Hablamos sobre las residencias disponibles. Le interesa la unidad con alberca privada y mayor superficie de terreno. Pidió una visita al proyecto para conocerlo en persona.',
                    fecha: '2025-06-17',
                    hora: '10:00',
                    vendedor: 'Luis Torres',
                    resultado: 'positivo',
                    duracion: '15 min',
                },
            ],
        },
        {
            nombre: 'Patricia Hernández',
            email: 'phernandez@gmail.com',
            telefono: '33-2222-3456',
            proyecto: 'Proyecto Arboleda',
            propiedad: 'Arboleda Lote 22 - Modelo B',
            estado: 'Cerrado',
            fecha: '2025-06-05',
            vendedor: 'María López',
            fuente: 'Portal Inmobiliario',
            presupuesto: '$210,000 - $240,000',
            notas: 'Compró Casa 8. Crédito bancario preaprobado. Escrituración en proceso.',
            interacciones: [
                {
                    tipo: 'llamada',
                    titulo: 'Contacto desde portal',
                    descripcion: 'Patricia dejó sus datos en el portal buscando casas en Tegucigalpa. La llamé, tiene crédito bancario preaprobado por $220K. Ideal para el proyecto.',
                    fecha: '2025-06-05',
                    hora: '11:00',
                    vendedor: 'María López',
                    resultado: 'positivo',
                    duracion: '15 min',
                },
                {
                    tipo: 'visita',
                    titulo: 'Tour por el desarrollo',
                    descripcion: 'La llevé a conocer Arboleda. Le mostré Casa 8 y Casa 12. Prefirió la 8 por el jardín y la distribución interior. Quiere avanzar.',
                    fecha: '2025-06-07',
                    hora: '10:00',
                    vendedor: 'María López',
                    resultado: 'positivo',
                    duracion: '2 hrs',
                },
                {
                    tipo: 'cierre',
                    titulo: '✅ Venta cerrada — Casa 8',
                    descripcion: 'Firma de contrato y trámite hipotecario iniciado. Banco aprobó definitivamente el crédito. Escrituración estimada en 45 días.',
                    fecha: '2025-06-10',
                    hora: '09:00',
                    vendedor: 'María López',
                    resultado: 'positivo',
                },
            ],
        },
        {
            nombre: 'Andrés Luna',
            email: 'aluna@empresa.com',
            telefono: '33-8888-2345',
            proyecto: 'Plaza Montero',
            propiedad: 'Plaza Montero PB Local 3',
            estado: 'Nuevo',
            fecha: '2025-06-18',
            vendedor: 'Carlos Méndez',
            fuente: 'Google Ads',
            presupuesto: '$65,000 - $80,000',
            notas: 'Busca local para consultorio médico. Necesita al menos 50 m² y acceso para personas con discapacidad.',
            interacciones: [
                {
                    tipo: 'email',
                    titulo: 'Lead recibido de Google Ads',
                    descripcion: 'Andrés llenó el formulario de Google. Le respondí automáticamente con la información de Plaza Montero. Pendiente llamarle mañana por la mañana.',
                    fecha: '2025-06-18',
                    hora: '15:00',
                    vendedor: 'Carlos Méndez',
                    resultado: 'neutro',
                },
            ],
        },
        {
            nombre: 'Valentina Cruz',
            email: 'vcruz@hotmail.com',
            telefono: '33-1111-6789',
            proyecto: 'Bosque Alto',
            propiedad: 'Bosque Alto Townhouse 12',
            estado: 'Perdido',
            fecha: '2025-06-01',
            vendedor: 'Ana Rodríguez',
            fuente: 'Facebook Ads',
            presupuesto: '$155,000 - $175,000',
            notas: 'Decidió comprar un terreno en lugar de un townhouse construido. Presupuesto insuficiente para Bosque Alto.',
            interacciones: [
                {
                    tipo: 'llamada',
                    titulo: 'Primer contacto',
                    descripcion: 'Valentina vio el anuncio en Facebook. Interesada en Bosque Alto, pero su presupuesto está un poco por debajo del precio de las unidades disponibles.',
                    fecha: '2025-06-01',
                    hora: '14:00',
                    vendedor: 'Ana Rodríguez',
                    resultado: 'neutro',
                    duracion: '12 min',
                },
                {
                    tipo: 'nota',
                    titulo: '❌ Lead perdido — Cambio de decisión',
                    descripcion: 'La clienta nos informó que decidió mejor comprar un terreno en Valle de Ángeles para construir a su gusto y ritmo. El precio final del townhouse superaba su capacidad actual.',
                    fecha: '2025-06-05',
                    hora: '10:00',
                    vendedor: 'Ana Rodríguez',
                    resultado: 'negativo',
                },
            ],
        },
    ],
}