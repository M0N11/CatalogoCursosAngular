import { Component, input, output } from '@angular/core';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  SearchScope,
  SearchSuggestion,
} from '../../../models/catalog.models';

@Component({
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatButtonToggleModule,
  ],
  selector: 'app-catalog-search',
  styleUrl: './catalog-search.scss',
  templateUrl: './catalog-search.html',
})
export class CatalogSearch {
  query = input.required<string>(); // Texto actual escrito en el buscador
  scope = input.required<SearchScope>(); // Filtro activo: todos, solo curso o solo sector
  suggestions = input.required<SearchSuggestion[]>(); // Lista de sugerencias predictivas que coinciden con el texto
  showSuggestions = input.required<boolean>(); // Controla si la lista desplegable de sugerencias está visible
  // Eventos para avisar al componente padre cuando cambia la búsqueda
  queryChange = output<string>();
  scopeChange = output<SearchScope>();
  clear = output<void>();
  suggestionSelect = output<SearchSuggestion>();
  searchFocus = output<void>();
  searchBlur = output<void>();

  displaySuggestion = (suggestion: SearchSuggestion | string | null): string => {
    if (!suggestion) {
      return '';
    }
    return typeof suggestion === 'string' ? suggestion : suggestion.label;
  };

  onInputChange(value: string): void {
    this.queryChange.emit(value);
  }

  onOptionSelected(
    event: MatAutocompleteSelectedEvent,
    inputEl: HTMLInputElement
  ): void {
    const selected = event.option.value as SearchSuggestion | undefined;
    if (selected && typeof selected === 'object') {
      // Asegura que el input refleje el texto exacto elegido y dispare la búsqueda
      inputEl.value = selected.label;
      this.queryChange.emit(selected.label);
      this.suggestionSelect.emit(selected);
    }
  }
}
