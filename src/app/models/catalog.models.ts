export interface User {
    name: string;
    lastName: string;
}
export interface Sector {
    id: number;
    name: string;
    colorTheme: string;
}
export interface Course {
    name: string;
    imageUrl: string;
    sector: Sector;
}
export interface Inscription{
    courseId: number;
    inscripcionDate: string;     
    certificationDate: string;
    advance: number;
    scoreCourse: number;
    folioCertificate: string;
    anyTest: boolean;
    course: Course;
}
export interface UserCatalogResponse {
  email: string;
  people: User[];
  inscriptions: Inscription[];
}
export interface CategorySection {
  sector: Sector;
  icon: string;
  items: Inscription[];
}