export type Modality = 'presencial' | 'online' | 'ambas';

export type ClientAge = 'ninos' | 'adolescentes' | 'jovenes' | 'adultos' | 'adultos-mayores';

export type Gender = 'femenino' | 'masculino' | 'no-binario' | 'otro';

export type UserRole = 'user' | 'admin';

export const CLIENT_AGE_OPTIONS = [
    { id: 'ninos', label: 'Niños' },
    { id: 'adolescentes', label: 'Adolescentes' },
    { id: 'jovenes', label: 'Jóvenes' },
    { id: 'adultos', label: 'Adultos' },
    { id: 'adultos-mayores', label: 'Adultos Mayores' },
] as const;

export interface User {
    id: string;
    email: string;
    name: string;
    avatar_url?: string;
    role: UserRole;
    created_at: string;
}

export interface Specialty {
    id: string;
    name: string;
    slug: string;
    description?: string;
}

export interface Insurance {
    id: string;
    name: string;
    slug: string;
    category?: 'prepaga' | 'obra-social' | 'particular';
}

export interface Professional {
    id: string;
    name: string;
    slug: string;
    title?: string;
    license?: string;
    bio: string;
    photo_url: string;
    gender: Gender;
    age: number;
    birth_date?: string;
    specialties: string[];
    insurances: string[];
    modality: Modality;
    address: string;
    neighborhood?: string;
    city?: string;
    lat: number;
    lng: number;
    instagram_url: string | null;
    contact_email: string;
    contact_phone: string;
    whatsapp_number?: string;
    is_active: boolean;
    is_featured: boolean;
    session_price?: string;
    approach?: string;
    client_age?: ClientAge[];
    example: 1 | 2 | null;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string;
    hired_at: string;
}

export type ProfFormData = {
    name: string;
    title: string;
    license: string;
    bio: string;
    photo_url: string;
    gender: 'femenino' | 'masculino' | 'no-binario' | 'otro';
    age: number;
    specialties: string[];
    insurances: string[];
    modality: 'presencial' | 'online' | 'ambas';
    address: string;
    neighborhood: string;
    city: string;
    lat: number;
    lng: number;
    instagram_url: string | null;
    contact_email: string;
    contact_phone: string;
    session_price: string;
    approach: string;
    client_age: ClientAge[];
    is_active: boolean;
    is_featured: boolean;
    example: 1 | 2 | null;
    hired_at: string;
};

export interface MatriculaStatus {
    checking: boolean;
    found: boolean | null;
    nombreSugerido: string | null;
    duplicate: boolean;
}

export interface ProfessionalFilters {
    searchQuery?: string;
    gender?: 'all' | 'femenino' | 'masculino' | 'no-binario' | 'otro';
    ageRange?: 'all' | '20-35' | '36-49' | '50+';
    specialty?: string;
    insurance?: string;
    modality?: 'all' | 'presencial' | 'online' | 'ambas';
    clientAge?: ClientAge[];
}

export interface Article {
    id: string;
    title: string;
    slug: string;
    cover_url: string;
    excerpt: string;
    content: string;
    author: string;
    author_role?: string;
    reading_time_minutes: number;
    tags: string[];
    published_at?: string;
    created_at?: string; // <-- Por las dudas
    updated_at?: string;
    is_published: boolean;
    deleted_at?: string;
}

export interface FilterState {
    searchQuery: string;
    gender: string;
    ageRange: string; // 'all' | '20-35' | '36-49' | '50+'
    specialty: string;
    insurance: string;
    modality: string; // 'all' | 'presencial' | 'online' | 'ambas'
    sortByProximity: boolean;
    clientAge: ClientAge[];
}

export interface UserLocation {
    lat: number;
    lng: number;
    accuracy?: number;
    addressName?: string;
}

export type ArticleFormData = Pick<Article, 'title' | 'cover_url' | 'excerpt' | 'content'>;

export type ArticleFormState = ArticleFormFields & Record<string, unknown>;

export type ArticleFormFields = Pick<
    Article,
    'title' | 'cover_url' | 'excerpt' | 'content' | 'author' | 'author_role'
>;

export const EMPTY_ARTICLE_FORM: ArticleFormFields = {
    title: '',
    cover_url: '',
    excerpt: '',
    content: '',
    author: '',
    author_role: '',
};

export interface AdminStats {
    totalViews: number;
    totalContacts: number;
    totalFavorites: number;
}

export const EMPTY_STATS: AdminStats = {
    totalViews: 0,
    totalContacts: 0,
    totalFavorites: 0,
};

export interface GeocodeCandidate {
    label: string;
    lat: number;
    lng: number;
    localidad: string | null;
    localidadCensal: string | null;
    departamento: string | null;
    provincia: string | null;
}

/** Subset de Professional que el autocompletar necesita mostrar. */
export type ProfessionalSuggestion = Professional;

/**
 * `filteredProfessionals` puede ser cualquier subset de Professional,
 * pero el módulo solo necesita estos campos para renderizar la tabla.
 */
export type ProfessionalListItem = Pick<
    Professional,
    | 'id'
    | 'name'
    | 'photo_url'
    | 'license'
    | 'age'
    | 'specialties'
    | 'modality'
    | 'neighborhood'
    | 'city'
    | 'is_featured'
    | 'is_active'
    | 'hired_at'
>;

export const SPECIALTIES_CATALOG: Specialty[] = [
    {
        id: '1',
        name: 'Terapia Cognitivo Conductual (TCC)',
        slug: 'tcc',
        description:
            'Enfoque práctico y orientado a metas para modificar patrones de pensamiento y conducta.',
    },
    {
        id: '2',
        name: 'Psicoanálisis',
        slug: 'psicoanalisis',
        description: 'Exploración del inconsciente, la historia vincular y los deseos profundos.',
    },
    {
        id: '3',
        name: 'Psicología Perinatal',
        slug: 'perinatal',
        description:
            'Acompañamiento en fertilidad, embarazo, puerperio y primeros años de crianza.',
    },
    {
        id: '4',
        name: 'Trauma y EMDR',
        slug: 'trauma-emdr',
        description: 'Procesamiento de vivencias traumáticas y desensibilización emocional.',
    },
    {
        id: '5',
        name: 'Terapia de Pareja',
        slug: 'parejas',
        description:
            'Comunicación asertiva, acuerdos vinculares y superación de conflictos en pareja.',
    },
    {
        id: '6',
        name: 'Terapia Sistémica',
        slug: 'sistemica',
        description: 'Análisis de dinámicas familiares, roles y sistemas relacionales.',
    },
    {
        id: '7',
        name: 'Mindfulness y ACT',
        slug: 'mindfulness-act',
        description:
            'Terapia de Aceptación y Compromiso, flexibilidad psicológica y atención plena.',
    },
    {
        id: '8',
        name: 'Neuropsicología y Cognición',
        slug: 'neuropsicologia',
        description: 'Evaluación y estimulación de funciones cerebrales y procesos cognitivos.',
    },
    {
        id: '9',
        name: 'Diversidad y Género',
        slug: 'diversidad-genero',
        description:
            'Espacio seguro y afirmativo para la comunidad LGBTIQ+ y diversidad de género.',
    },
    {
        id: '10',
        name: 'Orientación Vocacional',
        slug: 'orientacion-vocacional',
        description: ' ',
    },
    {
        id: '11',
        name: 'Psico Oncología',
        slug: 'psico-oncologia',
        description: ' ',
    },
    {
        id: '12',
        name: 'Psicología Perinata',
        slug: 'psicologia-perinatal',
        description: ' ',
    },
    {
        id: '13',
        name: 'Autismo',
        slug: 'autismo',
        description: ' ',
    },
    {
        id: '14',
        name: 'Psicosis',
        slug: 'psicosis',
        description: ' ',
    },
    {
        id: '15',
        name: 'Psicología del Deporte',
        slug: 'psicologia-del-deporte',
        description: ' ',
    },
    {
        id: '16',
        name: 'Trastorno de la Conducta Alimentara (TCA)',
        slug: 'trastorno-de-la-conducta-alimentaria',
        description: ' ',
    },
    {
        id: '17',
        name: 'Adicciones',
        slug: 'adicciones',
        description: ' ',
    },
];

export const INSURANCES_CATALOG: Insurance[] = [
    { id: '1', name: 'Particular', slug: 'particular', category: 'particular' },
    { id: '2', name: 'AMFFA', slug: 'amffa', category: 'obra-social' },
    { id: '3', name: 'AVALIAN', slug: 'avalian', category: 'obra-social' },
    { id: '4', name: 'COMEI', slug: 'comei', category: 'obra-social' },
    { id: '5', name: 'DASUTEN', slug: 'dasuten', category: 'obra-social' },
    { id: '6', name: 'OSCAP', slug: 'oscap', category: 'obra-social' },
    { id: '7', name: 'MUTUAL FEDERADA', slug: 'mutual-federada', category: 'obra-social' },
    { id: '8', name: 'OSFATUN', slug: 'osfatun', category: 'obra-social' },
    { id: '9', name: 'OSPE', slug: 'ospe', category: 'obra-social' },
    { id: '10', name: 'OSPJN', slug: 'ospjn', category: 'obra-social' },
    { id: '11', name: 'PRIMEDIC', slug: 'primedic', category: 'obra-social' },
    { id: '12', name: 'SADAIC', slug: 'sadaic', category: 'obra-social' },
    { id: '13', name: 'PEQUEÑA FAMILIA', slug: 'fequena-familia', category: 'obra-social' },
    { id: '14', name: 'OSDE', slug: 'osde', category: 'prepaga' },
];
