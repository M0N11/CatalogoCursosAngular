import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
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
  UserCatalogResponse,
} from '../../../models/catalog.models';
import { CatalogSearch } from '../../../shared/components/catalog-search/catalog-search';
import { CourseSection } from '../../../shared/components/course-section/course-section';
import { mapCatalogToCategories } from '../utils/catalog.mapper';

@Component({
  imports: [CatalogSearch, CourseSection, DatePipe],
  selector: 'app-catalog-page',
  styleUrl: './catalog-page.scss',
  templateUrl: './catalog-page.html',
})
export class CatalogPage implements OnInit {
  // Servicio que consulta los datos del catálogo desde el API
  private readonly catalogService = inject(CourseService);

  // Lista de categorías agrupadas por sector
  readonly categories = signal<CategorySection[]>([]);

  // Conjunto con los id de sectores actualmente expandidos
  readonly expandedSectorIds = signal<Set<number>>(new Set());

  // Curso seleccionado para mostrar en el modal de detalle
  readonly selectedInscription = signal<Inscription | null>(null);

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

    // Si el buscador está vacío, regresamos todas las categorías completas
    if (!query) {
      return this.categories();
    }

    const resultado: CategorySection[] = [];

    for (const category of this.categories()) {
      const nombreSector = this.limpiarTexto(category.sector.name);
      const coincideSector = nombreSector.includes(query);

      // Si el filtro es solo por sector, revisamos únicamente el nombre del sector
      if (scope === 'sector') {
        if (coincideSector) {
          resultado.push(category);
        }
        continue;
      }

      // Si el filtro es "Todos" y coincide el sector, mostramos toda esa categoría
      if (scope === 'all' && coincideSector) {
        resultado.push(category);
        continue;
      }

      // Buscamos curso por curso dentro de la categoría
      const cursosFiltrados = category.items.filter((item) =>
        this.limpiarTexto(item.course.name).includes(query)
      );

      // Solo agregamos la categoría si encontró al menos un curso coincidente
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

    // Primero agregamos hasta 4 sectores que coincidan con lo escrito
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

    // Después completamos hasta 8 sugerencias con cursos que coincidan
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
    this.loadCatalog();
  }

  // Consulta el servicio y agrupa las inscripciones por sector
  loadCatalog(): void {
    this.loading.set(true);
    this.error.set(null);

    this.catalogService
      .getDataCatalog()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data: UserCatalogResponse) => {
          const categories = mapCatalogToCategories(data);
          this.categories.set(categories);
        },
        error: (err) => {
          console.error('Error al cargar el catálogo de cursos:', err);
          this.error.set('No fue posible cargar los cursos.');
        },
      });
  }

  // Actualiza el texto de búsqueda cuando el usuario escribe
  onSearchInput(value: string): void {
    this.searchQuery.set(value);
    this.searchFocused.set(true);
  }

  // Abre la lista predictiva al entrar al input
  onSearchFocus(): void {
    this.searchFocused.set(true);
  }

  // Cierra la lista predictiva al salir del input
  onSearchBlur(): void {
    this.searchFocused.set(false);
  }

  // Cambia el tipo de filtro entre todos, por curso o por sector
  setSearchScope(scope: SearchScope): void {
    this.searchScope.set(scope);
  }

  // Reinicia el texto y el filtro del buscador
  clearSearch(): void {
    this.searchQuery.set('');
    this.searchScope.set('all');
    this.searchFocused.set(false);
  }

  // Aplica la sugerencia elegida, abre su sector y oculta el desplegable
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

  // Alterna el estado expandido/colapsado de un sector al hacer clic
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

  // Devuelve true si el sector está abierto manualmente o por una búsqueda activa
  isSectorExpanded(sectorId: number): boolean {
    return this.hasActiveSearch() || this.expandedSectorIds().has(sectorId);
  }

  // Abre el modal con la información del curso seleccionado
  onCourseSelected(inscription: Inscription): void {
    this.selectedInscription.set(inscription);
  }

  // Cierra el modal de detalle del curso
  closeCourseDetail(): void {
    this.selectedInscription.set(null);
  }

  // Permite cerrar el modal presionando la tecla Escape
  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedInscription()) {
      this.closeCourseDetail();
    }
  }

  // Pasa el texto a minúsculas y quita acentos para comparar más fácil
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
