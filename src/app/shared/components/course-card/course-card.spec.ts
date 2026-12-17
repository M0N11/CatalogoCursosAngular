import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Inscription } from '../../../models/catalog.models';
import { CourseCard } from './course-card';

describe('CourseCard', () => {
  let component: CourseCard;
  let fixture: ComponentFixture<CourseCard>;

  const mockInscription: Inscription = {
    courseId: 1,
    inscripcionDate: '2026-01-01',
    certificationDate: '',
    advance: 50,
    scoreCourse: 90,
    folioCertificate: '',
    anyTest: true,
    course: {
      name: 'Angular Básico',
      imageUrl: 'https://example.com/course.png',
      sector: {
        id: 1,
        name: 'Tecnología',
        colorTheme: '#19AAA3',
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseCard],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('inscription', mockInscription);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render Material card with progress bar and emit selection on click', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('mat-card')).not.toBeNull();
    expect(compiled.querySelector('mat-progress-bar')?.getAttribute('aria-valuenow')).toBe('50');

    let selectedCourseId: number | undefined;
    component.courseSelected.subscribe((item) => {
      selectedCourseId = item.courseId;
    });

    const button = compiled.querySelector('.course-card__button') as HTMLButtonElement;
    button.click();

    expect(selectedCourseId).toBe(1);
  });
});
