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
    expect(component.categories().length).toBe(1);
    expect(component.categories()[0].sector.name).toBe('Tecnología');
    expect(component.totalCourses()).toBe(2);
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

    expect(component.selectedInscription()?.course.name).toBe('Curso 1');
    expect(compiled.querySelector('.course-modal')).not.toBeNull();
  });
});
