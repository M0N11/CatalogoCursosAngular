# Catálogo de Cursos Angular

Aplicación web desarrollada con **Angular 22** para consultar y explorar un catálogo de cursos agrupados por sector/categoría a partir de un servicio REST, con búsqueda predictiva por curso y por sector, tarjetas con progreso de avance, modal de detalle e indicador de carga con **Angular Material**.

---

## Requisitos

| Herramienta | Versión requerida / utilizada |
| --- | --- |
| **Node.js** | `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0` (probado en `v26.13.0`) |
| **npm** | `11.20.0` (o `>=8.0.0`) |
| **Angular CLI** | `22.3.1` |
| **Angular / Angular Material / CDK** | `@angular/core ^22.3.0`, `@angular/material ^22.3.4`, `@angular/cdk ^22.3.4` |
| **TypeScript** | `~6.0.2` |
| **Vitest** | `^5.0.0` (ejecución de pruebas unitarias con `ng test`) |

> [!NOTE]
> En desarrollo local se utiliza [proxy.conf.json](proxy.conf.json) (ya configurado en [angular.json](angular.json)) para redirigir `/old/api` hacia `https://besvc.capacitateparaelempleo.org` y evitar el bloqueo **CORS** del navegador.

---

## Pasos de ejecución

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Levantar el servidor de desarrollo**:
   ```bash
   ng serve
   ```
   *(También puedes usar `npm start`.)*

3. **Abrir en el navegador**:
   Navega a `http://localhost:4200/`. La aplicación recargará automáticamente ante cambios en los archivos fuente.

4. **Otros comandos útiles**:
   - **Compilar para producción**:
     ```bash
     ng build
     ```
     Genera los artefactos optimizados en `dist/catalogo-cursos-angular/`.
   - **Ejecutar pruebas unitarias**:
     ```bash
     ng test --watch=false
     ```

---

## Estructura del proyecto

```text
catalogo-cursos-angular/
├── angular.json                                  # Configuración de build, serve (con proxyConfig) y test
├── package.json                                  # Dependencias y scripts npm
├── proxy.conf.json                               # Proxy de desarrollo para /old/api
├── tsconfig.json / tsconfig.app.json / tsconfig.spec.json
└── src/
    ├── index.html                                # Documento raíz y fuentes (Roboto / Material Symbols)
    ├── main.ts                                   # Bootstrap standalone de la aplicación
    ├── styles.scss                               # Punto de entrada de estilos globales
    ├── styles/
    │   ├── variables.scss                        # Variables CSS institucionales, bordes, sombras y espaciados
    │   └── theme.scss                            # Estilos base globales
    └── app/
        ├── app.ts / app.html / app.scss          # Componente raíz con <router-outlet />
        ├── app.config.ts                         # Providers globales (provideRouter, provideHttpClient)
        ├── app.routes.ts                         # Rutas de la aplicación (ruta raíz -> CatalogPage)
        ├── core/
        │   └── services/
        │       ├── course-service.ts             # Servicio HTTP (@Service) para obtener el catálogo
        │       └── course-service.spec.ts
        ├── models/
        │   └── catalog.models.ts                 # Interfaces de API (UserCatalogResponse, Inscription, Course, Sector) y vista
        ├── features/
        │   └── catalog/
        │       ├── catalog-page/
        │       │   ├── catalog-page.ts           # Estado del catálogo, buscador predictivo, acordeón y modal
        │       │   ├── catalog-page.html         # Barra de usuario, buscador, secciones y modal de detalle
        │       │   ├── catalog-page.scss
        │       │   └── catalog-page.spec.ts
        │       └── utils/
        │           └── catalog.mapper.ts         # Agrupación por sector y mapeo de íconos
        └── shared/
            └── components/
                ├── catalog-search/               # Buscador predictivo (MatFormField, MatAutocomplete, MatButtonToggleGroup)
                │   ├── catalog-search.ts / .html / .scss
                ├── course-section/               # Sección desplegable por sector con contador y cuadrícula de cursos
                │   ├── course-section.ts / .html / .scss / .spec.ts
                └── course-card/                  # Tarjeta de curso (MatCard, MatProgressBar, MatButton, MatSpinner)
                    ├── course-card.ts / .html / .scss / .spec.ts
```

---

## Decisiones técnicas

- **Arquitectura Standalone**: Toda la aplicación (`App`, `CatalogPage`, `CatalogSearch`, `CourseSection`, `CourseCard`) prescinde de `NgModule`, importando únicamente los módulos y componentes necesarios en cada pieza y configurando `provideRouter` y `provideHttpClient` en [app.config.ts](src/app/app.config.ts).
- **Signals para estado y derivación reactiva**:
  - En `CatalogPage` se usan `signal` (`categories`, `expandedSectorIds`, `searchQuery`, `searchScope`, `openingCourseId`, `selectedInscription`, `loading`, `error`) junto con `computed` (`totalCourses`, `filteredCategories`, `filteredCoursesCount`, `suggestions`, `showSuggestions`, `userInitials`) para mantener el estado predecible y sin suscripciones manuales adicionales.
  - Los componentes hijos utilizan `input()` / `input.required()` y `output()` basados en signals.
- **Angular Material con identidad visual propia**:
  - Se integraron componentes de `@angular/material` (`MatCard`, `MatProgressBar`, `MatButton`, `MatProgressSpinner`, `MatFormField`, `MatInput`, `MatAutocomplete`, `MatButtonToggleGroup`, `MatIcon`) sobre el tema preconstruido `azure-blue.css`.
  - Se personalizaron tokens CSS (`--mat-card-outlined-*`, `--mat-progress-bar-*`, `--mat-button-filled-*`, `--mat-progress-spinner-*`) para respetar los colores institucionales y el color temático dinámico de cada sector (`--sector-color`).
- **Separación de responsabilidades (lógica, plantilla y estilos)**:
  - Cada componente separa `.ts`, `.html` y `.scss`, apoyándose en variables globales en [src/styles/variables.scss](src/styles/variables.scss).
  - La transformación de la respuesta plana `inscriptions` del API hacia `CategorySection[]` está aislada en la función pura `mapCatalogToCategories` ([catalog.mapper.ts](src/app/features/catalog/utils/catalog.mapper.ts)).
- **Mapeo de íconos por sector y manejo de imágenes**:
  - `SECTOR_ICONS` asigna un ícono representativo a cada `sector.id` con un valor por defecto (`📘`) para sectores no catalogados.
  - Las imágenes de los cursos (`300 × 300 px`) se muestran en contenedores cuadrados con `aspect-ratio: 1 / 1` y `object-fit: contain` para evitar recortes o pixelado.
- **Proxy de desarrollo**:
  - Se resolvió el error de `CORS Missing Allow Origin` durante el desarrollo local mediante [proxy.conf.json](proxy.conf.json) sin modificar el contrato del servicio.

---

## Áreas de mejora

Si se contara con más tiempo para evolucionar el proyecto, se priorizarían las siguientes mejoras:

1. **Pruebas unitarias**:
   - Añadir más pruebas con `HttpTestingController` para `CourseService` y escenarios de error/reintento en `CatalogPage`.
   - Incorporar más escenarios de pruebas unitarias dedicadas para `CatalogSearch` y `mapCatalogToCategories`.
2. **Rendimiento ante catálogos grandes**:
   - Implementar paginación por categoría,  o Virtual Scroll (`@angular/cdk/scrolling`) si el número de sectores o cursos creciera significativamente.
3. **Manejo de errores HTTP y observabilidad**:
   - Añadir un `HttpInterceptor` centralizado con reintentos automáticos, manejo diferenciado por códigos de estado (`4xx`, `5xx`, pérdida de red) para notificarle al usuario qué está pasando y notificaciones con `MatSnackBar` para que el usuario tenga notición y retroalimentación sobre los flujos.
4. **Accesibilidad y navegación**:
   - Migrar el modal de detalle a `MatDialog` para contar de forma nativa con focus-trap, restauración de foco y gestión de overlays del CDK.
   - Incorporar soporte de **environments** (`environment.ts` / `environment.development.ts`) para alternar entre el proxy local y la URL productiva con CORS habilitado.
   - Optimizar el presupuesto inicial del bundle y de `catalog-page.scss` mediante lazy loading de rutas (`loadComponent`).
5. **Tipado estricto**:
   - Revisar propiedades como fechas, porcentajes, folios de certificado (folioCertificate), descripciones o arreglos vacíos (people, inscriptions, courses) para modelar explícitamente su nulabilidad o ausencia en lugar de asumir que siempre existen.
6. **Diferenciar contratos crudos de la API (DTO / response) frente a modelos de dominio y vista**:
   - Separar estrictamente lo que devuelve el servicio HTTP (por ejemplo, campos que pueden venir null, undefined, en otro formato o con nombres inconsistentes) de los modelos internos que consume la UI.
