import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CourseService } from '../../../core/services/course-service';
import { UserCatalogResponse } from '../../../models/catalog.models';
import { CatalogPage } from './catalog-page';

describe('CatalogPage', () => {
  let component: CatalogPage;
  let fixture: ComponentFixture<CatalogPage>;

  const mockResponse: UserCatalogResponse = {
    email: 'test@example.com',
    people: [{ name: 'Ana', lastName: 'Pérez' }],
    inscriptions: [
      {
        courseId: 101,
        inscripcionDate: '2026-01-01',
        certificationDate: '',
        advance: 75,
        scoreCourse: 95,
        folioCertificate: '',
        anyTest: true,
        course: {
          name: 'Curso 1',
          imageUrl: 'https://example.com/1.png',
          sector: { id: 1, name: 'Tecnología', colorTheme: '#19AAA3' },
        },
      },
      {
        courseId: 102,
        inscripcionDate: '2026-01-02',
        certificationDate: '',
        advance: 100,
        scoreCourse: 100,
        folioCertificate: 'FOLIO-1',
        anyTest: true,
        course: {
          name: 'Curso 2',
          imageUrl: 'https://example.com/2.png',
          sector: { id: 1, name: 'Tecnología', colorTheme: '#19AAA3' },
        },
      },
      {
        courseId: 103,
        inscripcionDate: '2026-01-03',
        certificationDate: '',
        advance: 20,
        scoreCourse: 80,
        folioCertificate: '',
        anyTest: false,
        course: {
          name: 'Dibujo digital',
          imageUrl: 'https://example.com/3.png',
          sector: { id: 67, name: 'Arte', colorTheme: '#FF74CE' },
        },
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogPage],
      providers: [
        {
          provide: CourseService,
          useValue: {
            getDataCatalog: () => of(mockResponse),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should group inscriptions by sector and calculate total courses', () => {
    expect(component.categories().length).toBe(2);
    expect(component.categories()[0].sector.name).toBe('Tecnología');
    expect(component.totalCourses()).toBe(3);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('should expand sector cards on click and open selected course detail', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('app-course-card').length).toBe(0);

    const trigger = compiled.querySelector('.category-section__header') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();

    expect(component.isSectorExpanded(1)).toBe(true);
    expect(compiled.querySelectorAll('app-course-card').length).toBe(2);

    const viewButton = compiled.querySelector('.course-card__button') as HTMLButtonElement;
    viewButton.click();
    await fixture.whenStable();

    expect(component.openingCourseId()).toBe(101);
    expect(compiled.querySelector('mat-spinner')).not.toBeNull();

    await new Promise((resolve) => setTimeout(resolve, 400));
    await fixture.whenStable();

    expect(component.openingCourseId()).toBeNull();
    expect(component.selectedInscription()?.course.name).toBe('Curso 1');
    expect(compiled.querySelector('.course-modal')).not.toBeNull();
  });

  it('should filter by course and sector with predictive suggestions', async () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('app-catalog-search input[matInput]') as HTMLInputElement;

    input.dispatchEvent(new Event('focus'));
    input.value = 'tecnologia';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(component.showSuggestions()).toBe(true);
    expect(component.suggestions().some((s) => s.type === 'sector' && s.label === 'Tecnología')).toBe(true);
    expect(component.filteredCategories().length).toBe(1);
    expect(component.filteredCoursesCount()).toBe(2);

    input.value = 'dibujo';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(component.suggestions().some((s) => s.type === 'course' && s.label === 'Dibujo digital')).toBe(true);
    expect(component.filteredCategories().length).toBe(1);
    expect(component.filteredCategories()[0].sector.id).toBe(67);
    expect(component.filteredCoursesCount()).toBe(1);

    const optionBtn = document.querySelector('mat-option') as HTMLElement | null;
    if (optionBtn) {
      optionBtn.click();
    } else {
      component.selectSuggestion(component.suggestions()[0]);
    }
    await fixture.whenStable();

    expect(component.searchQuery()).toBe('Dibujo digital');
    expect(component.showSuggestions()).toBe(false);
    expect(compiled.querySelectorAll('app-course-card').length).toBe(1);
  });
});
