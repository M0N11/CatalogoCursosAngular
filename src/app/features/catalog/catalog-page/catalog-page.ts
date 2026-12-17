import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  HostListener,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs';
import { CourseService } from '../../../core/services/course-service';
import {
  CategorySection,
  Inscription,
  SearchScope,
  SearchSuggestion,
  User,
  UserCatalogResponse,
} from '../../../models/catalog.models';
import { CatalogSearch } from '../../../shared/components/catalog-search/catalog-search';
import { CourseSection } from '../../../shared/components/course-section/course-section';
import { mapCatalogToCategories } from '../utils/catalog.mapper';
import { MatIconModule } from '@angular/material/icon';

export interface ActiveUserInfo {
  fullName: string;
  email: string;
}

@Component({
  imports: [CatalogSearch, CourseSection, DatePipe, MatIconModule],
  selector: 'app-catalog-page',
  styleUrl: './catalog-page.scss',
  templateUrl: './catalog-page.html',
})
export class CatalogPage implements OnInit {
  // Servicio que consulta los datos del catálogo desde el API
  private readonly catalogService = inject(CourseService);
  private readonly destroyRef = inject(DestroyRef);

  // Referencia al temporizador usado para mostrar el spinner al abrir el modal
  private modalTimerId: ReturnType<typeof setTimeout> | null = null;

  // Datos del usuario ingresado obtenidos de UserCatalogResponse
  readonly currentUser = signal<ActiveUserInfo | null>(null);

  // Iniciales del usuario para el distintivo junto al ícono
  readonly userInitials = computed(() => {
    const user = this.currentUser();
    const baseText = (user?.fullName || user?.email || 'U').trim();
    const parts = baseText.split(/\s+/);

    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return baseText.slice(0, 2).toUpperCase();
  });

  // Lista de categorías agrupadas por sector
  readonly categories = signal<CategorySection[]>([]);

  // Conjunto con los id de sectores actualmente expandidos
  readonly expandedSectorIds = signal<Set<number>>(new Set());

  // Curso seleccionado para mostrar en el modal de detalle
  readonly selectedInscription = signal<Inscription | null>(null);

  // Id del curso cuyo modal está en proceso de apertura
  readonly openingCourseId = signal<number | null>(null);

  // Estados de carga y error de la petición HTTP
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Estado del buscador predictivo (lógica simplificada)
  readonly searchQuery = signal('');
  readonly searchScope = signal<SearchScope>('all');
  readonly searchFocused = signal(false);

  // Total de cursos disponibles en todo el catálogo
  readonly totalCourses = computed(() =>
    this.categories().reduce(
      (total, category) => total + category.items.length,
      0
    )
  );

  // Indica si el usuario escribió algún texto en el buscador
  readonly hasActiveSearch = computed(
    () => this.searchQuery().trim().length > 0
  );

  // Filtra las categorías y cursos según el texto escrito y el tipo de filtro
  readonly filteredCategories = computed(() => {
    const query = this.limpiarTexto(this.searchQuery());
    const scope = this.searchScope();

    if (!query) {
      return this.categories();
    }

    const resultado: CategorySection[] = [];

    for (const category of this.categories()) {
      const nombreSector = this.limpiarTexto(category.sector.name);
      const coincideSector = nombreSector.includes(query);

      if (scope === 'sector') {
        if (coincideSector) {
          resultado.push(category);
        }
        continue;
      }

      if (scope === 'all' && coincideSector) {
        resultado.push(category);
        continue;
      }

      const cursosFiltrados = category.items.filter((item) =>
        this.limpiarTexto(item.course.name).includes(query)
      );

      if (cursosFiltrados.length > 0) {
        resultado.push({
          ...category,
          items: cursosFiltrados,
        });
      }
    }

    return resultado;
  });

  // Cuenta cuántos cursos quedan visibles después de aplicar el buscador
  readonly filteredCoursesCount = computed(() => {
    let total = 0;
    for (const category of this.filteredCategories()) {
      total += category.items.length;
    }
    return total;
  });

  // Arma la lista de sugerencias predictivas (sectores y cursos) mientras escribe
  readonly suggestions = computed(() => {
    const query = this.limpiarTexto(this.searchQuery());
    const scope = this.searchScope();

    if (!query) {
      return [];
    }

    const sugerencias: SearchSuggestion[] = [];

    if (scope !== 'course') {
      for (const category of this.categories()) {
        if (this.limpiarTexto(category.sector.name).includes(query)) {
          sugerencias.push({
            id: `sector-${category.sector.id}`,
            type: 'sector',
            label: category.sector.name,
            subtitle: `Sector · ${category.items.length} ${
              category.items.length === 1 ? 'curso' : 'cursos'
            }`,
            colorTheme: category.sector.colorTheme,
            icon: category.icon,
            sectorId: category.sector.id,
          });
        }

        if (sugerencias.length >= 4) {
          break;
        }
      }
    }

    if (scope !== 'sector') {
      for (const category of this.categories()) {
        for (const item of category.items) {
          if (this.limpiarTexto(item.course.name).includes(query)) {
            sugerencias.push({
              id: `course-${item.courseId}`,
              type: 'course',
              label: item.course.name,
              subtitle: `Curso · ${item.course.sector.name}`,
              colorTheme: item.course.sector.colorTheme,
              sectorId: item.course.sector.id,
            });
          }

          if (sugerencias.length >= 8) {
            return sugerencias;
          }
        }
      }
    }

    return sugerencias;
  });

  // Muestra el menú predictivo solo si el input tiene foco, texto y coincidencias
  readonly showSuggestions = computed(
    () =>
      this.searchFocused() &&
      this.hasActiveSearch() &&
      this.suggestions().length > 0
  );

  ngOnInit(): void {
    // Limpiamos cualquier temporizador pendiente si el componente se destruye
    this.destroyRef.onDestroy(() => {
      if (this.modalTimerId !== null) {
        clearTimeout(this.modalTimerId);
        this.modalTimerId = null;
      }
    });

    this.loadCatalog();
  }

  // Consulta el servicio, extrae los datos del usuario y agrupa las inscripciones
  loadCatalog(): void {
    this.loading.set(true);
    this.error.set(null);

    this.catalogService
      .getDataCatalog()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data: UserCatalogResponse) => {
          this.currentUser.set(this.extractUserInfo(data));

          const categories = mapCatalogToCategories(data);
          this.categories.set(categories);
        },
        error: (err) => {
          console.error('Error al cargar el catálogo de cursos:', err);
          this.error.set('No fue posible cargar los cursos.');
        },
      });
  }

  private extractUserInfo(data: UserCatalogResponse): ActiveUserInfo | null {
    const primaryPerson: User | undefined = data.people?.[0];
    const fullName = [primaryPerson?.name, primaryPerson?.lastName]
      .filter(Boolean)
      .join(' ')
      .trim();
    const email = (data.email ?? '').trim();

    if (!fullName && !email) {
      return null;
    }

    return {
      fullName: fullName || email,
      email,
    };
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    this.searchFocused.set(true);
  }

  onSearchFocus(): void {
    this.searchFocused.set(true);
  }

  onSearchBlur(): void {
    this.searchFocused.set(false);
  }

  setSearchScope(scope: SearchScope): void {
    this.searchScope.set(scope);
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.searchScope.set('all');
    this.searchFocused.set(false);
  }

  selectSuggestion(suggestion: SearchSuggestion): void {
    this.searchQuery.set(suggestion.label);
    this.searchScope.set(suggestion.type);
    this.expandedSectorIds.update((current) => {
      const next = new Set(current);
      next.add(suggestion.sectorId);
      return next;
    });
    this.searchFocused.set(false);
  }

  toggleSector(sectorId: number): void {
    this.expandedSectorIds.update((current) => {
      const next = new Set(current);
      if (next.has(sectorId)) {
        next.delete(sectorId);
      } else {
        next.add(sectorId);
      }
      return next;
    });
  }

  isSectorExpanded(sectorId: number): boolean {
    return this.hasActiveSearch() || this.expandedSectorIds().has(sectorId);
  }

  // Muestra el spinner en el botón "Ver curso" mientras se abre el modal de detalle
  onCourseSelected(inscription: Inscription): void {
    if (this.openingCourseId() !== null) {
      return;
    }

    this.openingCourseId.set(inscription.courseId);

    this.modalTimerId = setTimeout(() => {
      this.modalTimerId = null;
      this.selectedInscription.set(inscription);
      this.openingCourseId.set(null);
    }, 350);
  }

  // Cierra el modal de detalle del curso
  closeCourseDetail(): void {
    if (this.modalTimerId !== null) {
      clearTimeout(this.modalTimerId);
      this.modalTimerId = null;
    }
    this.openingCourseId.set(null);
    this.selectedInscription.set(null);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedInscription()) {
      this.closeCourseDetail();
    }
  }

  private limpiarTexto(texto: string): string {
    return texto
      .toLowerCase()
      .trim()
      .replaceAll('á', 'a')
      .replaceAll('é', 'e')
      .replaceAll('í', 'i')
      .replaceAll('ó', 'o')
      .replaceAll('ú', 'u');
  }
}
