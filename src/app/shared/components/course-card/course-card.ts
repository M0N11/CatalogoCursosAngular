import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Inscription } from '../../../models/catalog.models';

@Component({
  imports: [MatCardModule, MatProgressBarModule, MatButtonModule],
  selector: 'app-course-card',
  styleUrl: './course-card.scss',
  templateUrl: './course-card.html',
})
export class CourseCard {

  inscription = input.required<Inscription>();// Datos del curso inscrito que se muestran en la card
  colorTheme = input<string>('#19AAA3'); // Color principal del sector para decorar la card

  // Evento que se emite al pulsar el botón "Ver curso"
  courseSelected = output<Inscription>();

  // Notifica al componente padre qué curso fue seleccionado
  onViewCourse(): void {
    this.courseSelected.emit(this.inscription());
  }
}
