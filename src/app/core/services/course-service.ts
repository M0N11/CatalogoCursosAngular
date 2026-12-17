import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { UserCatalogResponse } from '../../models/catalog.models';

@Service()
export class CourseService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = '/old/api/inscriptions/TestReport';

    getDataCatalog(): Observable <UserCatalogResponse> {
        return this.http.get<UserCatalogResponse>(
            this.apiUrl
        );
    }
}
