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
});
