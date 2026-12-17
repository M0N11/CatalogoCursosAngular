// Datos básicos del usuario que devuelve el servicio
export interface User {
  name: string;
  lastName: string;
}

// Información del sector o categoría a la que pertenece un curso
export interface Sector {
  id: number;
  name: string;
  colorTheme: string;
}

// Información principal de cada curso
export interface Course {
  name: string;
  imageUrl: string;
  sector: Sector;
}

// Registro de inscripción del usuario en un curso
export interface Inscription {
  courseId: number;
  inscripcionDate: string;
  certificationDate: string;
  advance: number;
  scoreCourse: number;
  folioCertificate: string;
  anyTest: boolean;
  course: Course;
}

// Respuesta completa del endpoint de catálogo
export interface UserCatalogResponse {
  email: string;
  people: User[];
  inscriptions: Inscription[];
}

// Estructura usada en la vista para agrupar cursos por sector
export interface CategorySection {
  sector: Sector;
  icon: string;
  items: Inscription[];
}

// Tipos de filtro disponibles en el buscador
export type SearchScope = 'all' | 'course' | 'sector';

// Elemento mostrado en la lista de sugerencias predictivas
export interface SearchSuggestion {
  id: string;
  type: 'sector' | 'course';
  label: string;
  subtitle: string;
  colorTheme: string;
  icon?: string;
  sectorId: number;
}
