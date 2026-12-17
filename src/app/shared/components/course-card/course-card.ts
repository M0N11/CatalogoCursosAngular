import { Component, input, output } from '@angular/core';
import { Inscription } from '../../../models/catalog.models';

@Component({
  imports: [],
  selector: 'app-course-card',
  styleUrl: './course-card.scss',
  templateUrl: './course-card.html',
})
export class CourseCard {
  inscription = input.required<Inscription>();

  colorTheme = input<string>('#19AAA3');

  courseSelected = output<Inscription>();

  onViewCourse(): void {
    this.courseSelected.emit(this.inscription());
  }
}
