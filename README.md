# open-ing-soft

**Ingeniería de software, de cero a producción.** Una ruta abierta, ilustrada y animada que empieza en qué es una variable y llega hasta arquitectura, producción y agentes de IA.

**Página:** https://anidroid1184.github.io/open-ing-soft/

![Pantalla de inicio: el paisaje del nivel 1 y Chigui, el capibara que guía la ruta](docs/img/inicio.png)

_English: an open, gamified path to learn software engineering from scratch, in Spanish, English and Chinese, with the programming language you choose. This README is in Spanish; the site and the code comments are in English too._

## Por qué existe

Aprender ingeniería de software por cuenta propia suele significar saltar entre cursos sueltos, sin saber qué sigue ni qué falta. Este proyecto quiere reunir en un solo camino lo que hoy está repartido: programar, probar, diseñar, analizar un problema, decidir una arquitectura y llevar algo a producción.

- **Desde cero.** La primera lección no supone nada.
- **A tu manera.** Eliges el idioma y el lenguaje de programación, y puedes cambiarlos cuando quieras.
- **Sin repetir lo que ya sabes.** Cada sección tiene un examen para adelantarla.
- **Pensar, no solo teclear.** Cada sección incluye un ejercicio de análisis y diseño.
- **Abierto.** La biblioteca enlaza material gratuito. Los libros de pago aparecen solo por su nombre.

No es una universidad, no representa a ninguna y no entrega títulos.

## Cómo se ve

| La sección | Una lección | El jefe | Tu perfil |
| --- | --- | --- | --- |
| ![Camino de paradas de la sección 1.1](docs/img/seccion.png) | ![Programa en Rust que se ejecuta línea por línea, con la memoria a la vista](docs/img/leccion.png) | ![Pregunta del jefe de la sección, con tres vidas](docs/img/jefe.png) | ![Perfil con experiencia, idioma y lenguaje](docs/img/perfil.png) |

## Qué tiene hoy

| | |
| --- | --- |
| Mapa completo | 9 niveles y 53 secciones, cada una con su biblioteca |
| Secciones jugables | 1.1 Programas y variables, 1.2 Decisiones |
| Idiomas | Español, inglés y chino |
| Lenguajes | Python, JavaScript, Java, C++, Go y Rust |
| En cada sección jugable | 4 lecciones, laboratorio, mesa de diseño, jefe y examen para adelantarla |
| Progreso | Experiencia, racha y perfil, guardados en tu navegador |

### La ruta

1. **Primeros pasos:** variables, decisiones, ciclos, funciones, listas, archivos y errores
2. **El oficio:** terminal, Git y GitHub, depurar, pruebas, código legible
3. **Programar bien:** objetos, programación funcional, tipos, estructuras de datos, algoritmos
4. **Web, datos y frameworks:** HTML y CSS, APIs, SQL, sesiones, frameworks de interfaz y de servidor
5. **Por debajo:** procesador, memoria y C, sistemas operativos, redes, concurrencia
6. **Análisis y diseño:** requisitos, modelado, patrones, estrategia de pruebas, estimación
7. **Arquitectura y producción:** estilos, sistemas distribuidos, entrega continua, seguridad, rendimiento
8. **IA y agentes:** modelos de lenguaje, RAG, herramientas, arquitectura y evaluación de agentes
9. **Especialidad y grado:** ética, especialidad, código abierto y proyecto final

## Clonar, instalar y ejecutar

Necesitas [Git](https://git-scm.com), [Node.js](https://nodejs.org) 22 o más nuevo y pnpm 10 (`npm install -g pnpm@10`).

```bash
git clone https://github.com/anidroid1184/open-ing-soft.git
cd open-ing-soft
pnpm install
pnpm dev
```

Abre la dirección que aparece en la terminal, normalmente http://localhost:5173.

| Comando | Para qué sirve |
| --- | --- |
| `pnpm dev` | Trabajar viendo los cambios al instante |
| `pnpm test` | Resolver todos los ejercicios en los 3 idiomas y los 6 lenguajes |
| `pnpm build` | Revisar los tipos y dejar la página lista en `dist/` |
| `pnpm check:compilers` | Comparar el simulador con los compiladores reales. Necesita `python3`, `node`, `java`, `g++`, `go` y `rustc`. Para uno solo: `pnpm check:compilers rust` |
| `pnpm screenshots` | Volver a tomar las imágenes de este README. Necesita Chrome y tener abierto `pnpm exec vite preview` |

### Publicar tu propia copia

1. Haz un fork del repositorio.
2. En **Settings > Pages**, elige **GitHub Actions** como fuente.
3. En la pestaña **Actions**, activa los flujos y ejecuta **Site**.

Desde ahí, cada cambio en `main` pasa las pruebas y se publica solo.

## Cómo funciona

Cada programa de una lección se escribe **una sola vez**, en un lenguaje pequeño propio. De ahí sale todo:

```
lección ──> programa en el lenguaje elegido ──> pantalla
                                                   │
         código del estudiante <───────────────────┘
                    │
                    ├─ se lee           (src/lang/parse.ts)
                    ├─ se revisa        (src/lang/check.ts)
                    └─ se ejecuta línea por línea (src/lang/run.ts)
```

Por eso la misma lección sirve para seis lenguajes, corre en el teléfono sin instalar nada y puede mostrar la memoria en cada paso. Ningún código sale del navegador.

| Carpeta | Contenido |
| --- | --- |
| `src/lang/` | Lenguaje de las lecciones: escribir, leer, revisar, ejecutar y calificar |
| `src/content/` | La ruta con su biblioteca y las secciones escritas |
| `src/game/` | Progreso, experiencia y racha |
| `src/ui/` | Pantallas, paisajes, Chigui, el editor y los textos |
| `tests/` | Pruebas de cada ejercicio |
| `scripts/` | Comparación con compiladores reales e imágenes del README |

### Límites del simulador

El simulador entiende solo lo que se ha enseñado hasta la sección 1.2: variables, operaciones, mostrar en pantalla y condiciones. Si escribes algo más avanzado, te dice que llega después. No reemplaza a un compilador: los niveles siguientes van a necesitar ejecución real.

## Aportar

**Una sección nueva.** Crea `src/content/section-X-Y.ts` tomando `section-1-1.ts` como ejemplo y agrégala en `src/content/index.ts`. Los tipos de ejercicio están en `src/content/types.ts`. Luego súmala a la lista de `scripts/check-compilers.ts`.

**Un idioma.** Agrégalo a `LOCALES` en `src/content/types.ts`. TypeScript señala cada texto que falta traducir.

**Un lenguaje de programación.** Agrégalo a `LANGS` en `src/lang/ast.ts` y enséñale su forma a `print.ts`, `parse.ts` y `check.ts`.

Antes de proponer un cambio, ejecuta `pnpm test` y `pnpm build`.

## Estado

Es un prototipo. Falta que una persona experta revise las lecciones y que alguien que hable chino revise esa traducción.

## Planes a futuro

- Escribir las secciones que siguen, empezando por ciclos y funciones
- Trabajar más el diseño, las animaciones y los paisajes
- Servicio web con registro, para seguir tu progreso desde cualquier dispositivo
- Proyectos por nivel, vinculados a tu GitHub y evaluados con pruebas automáticas
- Ejecución real de código para los niveles avanzados
- Más idiomas

## Inspiración

El orden de los temas se apoya en planes de estudio abiertos como [OSSU Computer Science](https://github.com/ossu/computer-science). Los materiales de cada sección están enlazados en la página y pertenecen a sus autores.
