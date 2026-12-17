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
  UserCatalogResponse,
} from '../../../models/catalog.models';
import { CourseSection } from '../../../shared/components/course-section/course-section';
import { mapCatalogToCategories } from '../utils/catalog.mapper';

@Component({
  imports: [CourseSection, DatePipe],
  selector: 'app-catalog-page',
  styleUrl: './catalog-page.scss',
  templateUrl: './catalog-page.html',
})
export class CatalogPage implements OnInit {
  private readonly catalogService = inject(CourseService);

  readonly categories = signal<CategorySection[]>([]);
  readonly expandedSectorIds = signal<Set<number>>(new Set());
  readonly selectedInscription = signal<Inscription | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly totalCourses = computed(() =>
    this.categories().reduce(
      (total, category) => total + category.items.length,
      0
    )
  );

  ngOnInit(): void {
    this.loadCatalog();
  }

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
    return this.expandedSectorIds().has(sectorId);
  }

  onCourseSelected(inscription: Inscription): void {
    this.selectedInscription.set(inscription);
  }

  closeCourseDetail(): void {
    this.selectedInscription.set(null);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedInscription()) {
      this.closeCourseDetail();
    }
  }
}
