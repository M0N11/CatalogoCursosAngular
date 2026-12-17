import { Component, input, output } from '@angular/core';
import {
  SearchScope,
  SearchSuggestion,
} from '../../../models/catalog.models';

@Component({
  imports: [],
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
}
