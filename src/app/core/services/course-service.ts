import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { UserCatalogResponse } from '../../models/catalog.models';

@Service()
export class CourseService {
    private readonly http = inject(HttpClient); // Cliente HTTP de Angular para consumir el servicio
    private readonly apiUrl = '/old/api/inscriptions/TestReport'; // Ruta relativa configurada con el proxy en desarrollo para evitar bloqueos CORS
    // Obtiene el catálogo completo de inscripciones y cursos del usuario
    getDataCatalog(): Observable <UserCatalogResponse> {
        return this.http.get<UserCatalogResponse>(
            this.apiUrl
        );
    }
}
