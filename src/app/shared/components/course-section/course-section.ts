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
  // Información del sector y los cursos que pertenecen a él
  category = input.required<CategorySection>();

  // Indica si las tarjetas de esta categoría están visibles o cerradas
  expanded = input<boolean>(false);

  // Id del curso cuyo modal se está abriendo para mostrar el spinner en su card
  openingCourseId = input<number | null>(null);

  // Evento al hacer clic en la cabecera del sector para abrir o cerrar
  toggled = output<number>();

  // Reenvía al componente padre el curso seleccionado dentro de esta sección
  courseSelected = output<Inscription>();

  // Emite el id del sector cuando el usuario hace clic en la categoría
  onToggle(): void {
    this.toggled.emit(this.category().sector.id);
  }
}
