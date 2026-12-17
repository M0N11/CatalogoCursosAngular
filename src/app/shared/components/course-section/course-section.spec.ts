import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategorySection } from '../../../models/catalog.models';
import { CourseSection } from './course-section';

describe('CourseSection', () => {
  let component: CourseSection;
  let fixture: ComponentFixture<CourseSection>;

  const mockCategory: CategorySection = {
    sector: {
      id: 1,
      name: 'Tecnología',
      colorTheme: '#19AAA3',
    },
    icon: 'computer',
    items: [],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseSection],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseSection);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('category', mockCategory);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit sector id when header is clicked', () => {
    const emitted: number[] = [];
    component.toggled.subscribe((id) => emitted.push(id));

    const button = (fixture.nativeElement as HTMLElement).querySelector(
      '.category-section__header'
    ) as HTMLButtonElement;
    button.click();

    expect(emitted).toEqual([1]);
  });
});
