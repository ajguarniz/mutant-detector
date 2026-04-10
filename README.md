# 🧬 MutantDNA — Detector de Secuencias Mutantes

![Angular](https://img.shields.io/badge/Angular-21.x-DD0031?style=flat-square&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
![Build](https://img.shields.io/badge/Build-Passing-brightgreen?style=flat-square)

Aplicación Angular que determina si un humano es **mutante** basándose en el análisis de su secuencia de ADN. Detecta patrones de 4 bases nitrogenadas iguales en cualquier dirección: horizontal, vertical o diagonal.

---

## 📋 Tabla de Contenidos

- [Demo](#-demo)
- [Descripción del Problema](#-descripción-del-problema)
- [Algoritmo](#-algoritmo)
- [Arquitectura](#-arquitectura)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías](#-tecnologías)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [API del Servicio](#-api-del-servicio)
- [Modelos de Datos](#-modelos-de-datos)
- [Tests](#-tests)
- [Decisiones de Diseño](#-decisiones-de-diseño)

---

## 🖥 Demo

Al iniciar la aplicación verás dos paneles principales:

| Panel Izquierdo | Panel Derecho |
|-----------------|---------------|
| Ingreso de secuencia ADN | Resultado del diagnóstico |
| Validación en tiempo real | Visualización de la matriz |
| Presets de ejemplo | Secuencias encontradas resaltadas |

**Ejemplos de prueba incluidos:**
- 🔴 **Caso Mutante** — Secuencias horizontal y diagonal
- 🟢 **Humano Normal** — Sin suficientes secuencias
- 🟣 **Diagonal** — Secuencia oblicua

---

## 🧪 Descripción del Problema

Dado un array de `strings` que representa una matriz **NxN** de ADN, determinar si el humano es mutante.

```typescript
isMutant(dna: string[]): boolean
```

### Reglas
- Cada `string` representa una fila de la tabla NxN
- Las letras válidas son: **A**, **T**, **C**, **G** (bases nitrogenadas)
- Un humano es **mutante** si se encuentran **más de una** secuencia de **4 letras iguales** consecutivas
- Las secuencias se detectan en dirección: **horizontal**, **vertical**, **diagonal ↘** y **anti-diagonal ↙**

### Ejemplo del enunciado

```typescript
const dna = [
  "ATGCGA",
  "CAGTGC",
  "TTATGT",
  "AGAAGG",
  "CCCCTA",  // ← secuencia horizontal: CCCC
  "TCACTG"
];

isMutant(dna); // → true
```

Secuencias detectadas:
- `AAAA` vertical en columna 1 (filas 1→4)
- `CCCC` horizontal en fila 5

---

## ⚙️ Algoritmo

### Estrategia: Búsqueda Direccional con Early Exit

El algoritmo recorre la matriz **una sola vez** evaluando las 4 direcciones desde cada celda. Se detiene tan pronto como encuentra más de 1 secuencia, sin necesidad de analizar el resto de la matriz.

```
Complejidad temporal: O(N²)   — caso promedio con early exit
Complejidad espacial: O(k)    — k = secuencias encontradas (máx. 2)
```

### Pseudocódigo

```
PARA cada celda (fila, col) en la matriz:
  PARA cada dirección en [→, ↓, ↘, ↙]:
    SI existen 4 bases iguales consecutivas DESDE (fila, col) EN dirección:
      AGREGAR secuencia a resultados
      SI resultados.length > 1:
        RETORNAR true  ← early exit
RETORNAR false
```

### Direcciones evaluadas

| Dirección    | Delta Fila | Delta Col | Ejemplo |
|--------------|:----------:|:---------:|---------|
| Horizontal   | 0          | +1        | `AAAA →` |
| Vertical     | +1         | 0         | `TTTT ↓` |
| Diagonal     | +1         | +1        | `GGGG ↘` |
| Anti-diagonal| +1         | -1        | `CCCC ↙` |

### Implementación central

```typescript
// En MutantDetectorService
private findAllSequences(dna: string[]): SequenceFound[] {
  const matrix = dna.map(row => row.toUpperCase().split(''));
  const n = matrix.length;
  const sequences: SequenceFound[] = [];

  const directions = [
    [0, 1,  'horizontal'],
    [1, 0,  'vertical'],
    [1, 1,  'diagonal'],
    [1, -1, 'anti-diagonal']
  ];

  outer: for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      for (const [dr, dc, direction] of directions) {
        const sequence = this.checkSequence(matrix, row, col, dr, dc, direction);
        if (sequence) {
          sequences.push(sequence);
          if (sequences.length > 1) break outer; // ← early exit
        }
      }
    }
  }

  return sequences;
}
```

---

## 🏗 Arquitectura

La aplicación sigue una arquitectura de **componentes standalone** con separación clara de responsabilidades:

```
┌─────────────────────────────────────────────────────┐
│                     App Component                   │
│  ┌──────────────────┐    ┌────────────────────────┐ │
│  │   DnaInput       │    │     DnaResult          │ │
│  │   Component      │    │     Component          │ │
│  │                  │    │                        │ │
│  │  - Formulario    │    │  - Tarjeta resultado   │ │
│  │  - Validación    │    │  - Lista secuencias    │ │
│  │  - Presets       │    │                        │ │
│  └────────┬─────────┘    └────────────────────────┘ │
│           │ (analyze)             │ (analysis)       │
│           ▼                       ▼                  │
│  ┌──────────────────────────────────────────────────┐│
│  │            MutantDetectorService                 ││
│  │  isMutant() · validateDna() · parseDnaInput()   ││
│  └──────────────────────────────────────────────────┘│
│                      │                               │
│           ┌──────────▼──────────┐                   │
│           │    DnaGrid          │                   │
│           │    Component        │                   │
│           │  - Visualización    │                   │
│           │  - Celdas coloreadas│                   │
│           └─────────────────────┘                   │
└─────────────────────────────────────────────────────┘
```

### Flujo de datos

```
Usuario ingresa ADN
      ↓
DnaInputComponent.onSubmit()
      ↓
MutantDetectorService.validateDna()  →  Error si inválido
      ↓
MutantDetectorService.isMutant()
      ↓
DnaAnalysis { isMutant, sequences[] }
      ↓
AppComponent.analysis (estado)
      ↓
DnaResultComponent  +  DnaGridComponent
```

---

## 📁 Estructura del Proyecto

```
mutant-detector/
├── src/
│   ├── app/
│   │   ├── models/
│   │   │   └── dna.ts                     # Interfaces TypeScript
│   │   ├── services/
│   │   │   ├── mutant-detector.ts         # Lógica del algoritmo
│   │   │   └── mutant-detector.spec.ts    # Tests unitarios (10 casos)
│   │   ├── components/
│   │   │   ├── dna-input/
│   │   │   │   ├── dna-input.ts           # Componente formulario
│   │   │   │   ├── dna-input.html         # Template
│   │   │   │   └── dna-input.scss         # Estilos
│   │   │   ├── dna-result/
│   │   │   │   ├── dna-result.ts          # Componente resultado
│   │   │   │   ├── dna-result.html        # Template
│   │   │   │   └── dna-result.scss        # Estilos
│   │   │   └── dna-grid/
│   │   │       ├── dna-grid.ts            # Componente matriz visual
│   │   │       ├── dna-grid.html          # Template
│   │   │       └── dna-grid.scss          # Estilos
│   │   ├── app.ts                         # Componente raíz
│   │   ├── app.html                       # Template raíz
│   │   ├── app.scss                       # Estilos globales + CSS vars
│   │   └── app.config.ts                  # Configuración Angular
│   ├── styles.scss                        # Estilos base globales
│   └── index.html                         # Entry point HTML
├── angular.json                           # Configuración CLI
├── package.json                           # Dependencias
├── tsconfig.json                          # Configuración TypeScript
└── README.md                              # Este archivo
```

---

## 🛠 Tecnologías

| Tecnología | Versión | Uso |
|------------|---------|-----|
| Angular | 21.x | Framework principal |
| TypeScript | 5.9 | Tipado estático |
| SCSS | — | Estilos con variables CSS |
| Jasmine + Karma | — | Testing unitario |
| Angular CLI | 21.x | Tooling y build |
| Node.js | 18+ | Entorno de ejecución |

### Características de Angular utilizadas

- ✅ **Standalone Components** — Sin NgModules
- ✅ **`inject()`** — Inyección funcional de dependencias
- ✅ **Control Flow syntax** — `@if`, `@for`, `@switch` (Angular 17+)
- ✅ **`@Input` / `@Output`** — Comunicación entre componentes
- ✅ **`OnChanges`** — Detección de cambios reactiva
- ✅ **FormsModule** — Two-way binding con `ngModel`
- ✅ **CSS Custom Properties** — Variables para theming consistente

---

## 🚀 Instalación

### Prerrequisitos

- **Node.js** 18 o superior
- **npm** 9 o superior
- **Angular CLI** 17 o superior (opcional, puede usarse `npx`)

```bash
# Verificar versiones
node --version   # v18+
npm --version    # v9+
```

### Pasos

```bash
# 1. Descomprimir el proyecto
unzip mutant-detector-angular.zip
cd mutant-detector

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
ng serve
```

La aplicación estará disponible en **http://localhost:4200**

### Instalación de Angular CLI (si no está instalado)

```bash
npm install -g @angular/cli
```

---

## 💻 Uso

### Servidor de desarrollo

```bash
ng serve
# → http://localhost:4200 con hot reload
```

### Build de producción

```bash
ng build --configuration production
# → Genera artefactos en /dist/mutant-detector/
```

### Usando la interfaz

1. **Ingresar el ADN** en el textarea, una fila por línea:
   ```
   ATGCGA
   CAGTGC
   TTATGT
   AGAAGG
   CCCCTA
   TCACTG
   ```

2. **O cargar un preset** haciendo clic en "Caso Mutante", "No Mutante" o "Diagonal"

3. Hacer clic en **"Analizar ADN"**

4. Ver el resultado:
   - 🔴 **MUTANTE** — Si se encontraron más de 1 secuencia
   - 🟢 **HUMANO** — Si no hay suficientes secuencias
   - La matriz se muestra con las secuencias **resaltadas con colores**

### Formatos de entrada aceptados

```
# Por salto de línea (recomendado)
ATGCGA
CAGTGC

# Por coma
ATGCGA,CAGTGC,TTATGT

# Minúsculas (se normaliza automáticamente)
atgcga
cagtgc
```

---

## 📦 API del Servicio

### `MutantDetectorService`

#### `isMutant(dna: string[]): DnaAnalysis`

Método principal. Analiza la secuencia y retorna el diagnóstico completo.

```typescript
import { MutantDetectorService } from './services/mutant-detector';

const service = inject(MutantDetectorService);

const result = service.isMutant(['ATGCGA', 'CAGTGC', 'TTATGT', 'AGAAGG', 'CCCCTA', 'TCACTG']);
console.log(result.isMutant);    // true
console.log(result.sequences);   // [{ direction: 'vertical', base: 'A', ... }, ...]
```

**Lanza** `Error` si el ADN es inválido.

---

#### `validateDna(dna: string[]): { valid: boolean; message: string }`

Valida la estructura del ADN antes del análisis.

```typescript
const validation = service.validateDna(['ATCG', 'ATC', 'ATCG']);
// { valid: false, message: 'La fila 2 tiene 3 caracteres, se esperaban 4. La matriz debe ser NxN.' }
```

**Validaciones aplicadas:**
- Array no vacío
- Longitud de fila = N (matriz cuadrada)
- Solo caracteres A, T, C, G
- Tamaño mínimo 4×4

---

#### `parseDnaInput(input: string): string[]`

Convierte texto plano (del textarea) en array de secuencias.

```typescript
service.parseDnaInput('atgcga\ncagtgc');
// → ['ATGCGA', 'CAGTGC']

service.parseDnaInput('ATGCGA,CAGTGC,TTATGT');
// → ['ATGCGA', 'CAGTGC', 'TTATGT']
```

---

## 📐 Modelos de Datos

```typescript
// Resultado completo del análisis
interface DnaAnalysis {
  dna: string[];              // Secuencia original
  isMutant: boolean;          // Resultado
  sequences: SequenceFound[]; // Secuencias detectadas
  analyzedAt: Date;           // Timestamp
}

// Una secuencia de 4 bases iguales encontrada
interface SequenceFound {
  direction: 'horizontal' | 'vertical' | 'diagonal' | 'anti-diagonal';
  startRow: number;           // Fila inicial (0-indexed)
  startCol: number;           // Columna inicial (0-indexed)
  base: string;               // Base nitrogenada (A/T/C/G)
  cells: CellPosition[];      // Coordenadas de las 4 celdas
}

// Posición de una celda en la matriz
interface CellPosition {
  row: number;
  col: number;
}

// Estado visual de una celda en el grid
interface CellState {
  base: string;
  isHighlighted: boolean;
  sequenceIndex: number;      // -1 si no pertenece a ninguna secuencia
  direction?: string;
}
```

---

## 🧪 Tests

### Ejecutar tests

```bash
# Modo interactivo (watch)
ng test

# Una sola ejecución
ng test --watch=false

# Con cobertura
ng test --watch=false --code-coverage
```

### Casos de prueba cubiertos

```
MutantDetectorService
  isMutant()
    ✅ detecta mutante con secuencia horizontal
    ✅ detecta mutante con el ejemplo del enunciado
    ✅ retorna false para humano normal
    ✅ detecta mutante con secuencia vertical
    ✅ detecta mutante con secuencia diagonal

  validateDna()
    ✅ rechaza ADN vacío
    ✅ rechaza matriz no cuadrada
    ✅ rechaza caracteres inválidos
    ✅ acepta ADN válido 4x4

  parseDnaInput()
    ✅ parsea entrada separada por comas
    ✅ parsea entrada separada por saltos de línea
    ✅ normaliza a mayúsculas
```

---

## 🎨 Decisiones de Diseño

### Tema visual: Sci-fi oscuro

Se eligió una paleta oscura (`#080c14` base) con acentos en azul eléctrico y toques de neón, coherente con el contexto biotecnológico del problema. Usa fuentes **Syne** (display), **DM Sans** (cuerpo) y **JetBrains Mono** (código/ADN).

### CSS Custom Properties

Toda la paleta de colores se define como variables CSS en `:root`, permitiendo mantener consistencia entre los 3 componentes sin necesidad de un preprocesador compartido:

```scss
--color-mutant: #f43f5e;
--seq-0: #f43f5e;  // Color secuencia 1
--seq-1: #a78bfa;  // Color secuencia 2
```

### Early Exit en el algoritmo

En lugar de buscar todas las secuencias posibles (potencialmente decenas), el algoritmo se detiene en cuanto encuentra 2. Esto reduce el tiempo de ejecución en casos mutantes típicos de O(N²) teórico a O(N) práctico.

### Standalone Components

Se usan componentes standalone (sin NgModules) siguiendo las recomendaciones de Angular 17+. Esto reduce el boilerplate y facilita el tree-shaking en el bundle de producción.

### Separación de validación

La validación del ADN está en el servicio (`validateDna`), no en el componente, de modo que puede ser reutilizada y testeada de forma independiente de la UI.

---

## 📝 Autor

Desarrollado como prueba técnica para el cargo de **Consultor Angular**.

---

*Construido con Angular 21 · TypeScript 5.9 · SCSS*
