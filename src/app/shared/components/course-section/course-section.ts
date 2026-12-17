import { Component, input, output } from '@angular/core';
import { CategorySection, Inscription } from '../../../models/catalog.models';
import { CourseCard } from '../course-card/course-card';

@Component({
  imports: [CourseCard],
  selector: 'app-course-section',
  styleUrl: './course-section.scss',
  templateUrl: './course-section.html',
})
export class CourseSection {
  category = input.required<CategorySection>();
  expanded = input<boolean>(false);

  toggled = output<number>();
  courseSelected = output<Inscription>();

  onToggle(): void {
    this.toggled.emit(this.category().sector.id);
  }
}
