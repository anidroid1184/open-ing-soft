# open-ing-soft

**Ingeniería de software, de cero a producción.** Un curso abierto, interactivo y animado que empieza en qué es una variable y llega hasta arquitectura, producción y agentes de IA.

**Página:** https://anidroid1184.github.io/open-ing-soft/

![Pantalla de inicio: los nueve niveles del curso, apilados como capas](docs/img/inicio.png)

_English: an open, interactive course to learn software engineering from scratch, in Spanish, English and Chinese, with the programming language you choose. This README is in Spanish; the site and the code comments are in English too._

## Por qué existe

Aprender ingeniería de software por cuenta propia suele significar saltar entre cursos sueltos, sin saber qué sigue ni qué falta. Este proyecto quiere reunir en un solo camino lo que hoy está repartido: programar, probar, diseñar, analizar un problema, decidir una arquitectura y llevar algo a producción.

- **Desde cero.** La primera lección no supone nada.
- **A tu manera.** Eliges el idioma y el lenguaje de programación, y puedes cambiarlos cuando quieras.
- **Siempre sabes cómo vas.** Cada respuesta dice si está bien o mal y por qué, y cada sección termina con una evaluación con resultado.
- **Sin repetir lo que ya sabes.** Cada sección tiene un examen para adelantarla.
- **Pensar, no solo teclear.** Cada sección incluye un ejercicio de análisis y diseño.
- **Abierto.** La biblioteca enlaza material gratuito. Los libros de pago aparecen solo por su nombre.

No es una universidad, no representa a ninguna y no entrega títulos.

## Cómo se ve

**El plan de estudios, con los nueve niveles**

![Nivel 8, IA y agentes, con sus secciones](docs/img/nivel.png)

**Una lección: el programa avanza línea por línea y se ve la memoria**

![Búsqueda binaria en Rust, ejecutándose paso a paso](docs/img/leccion.png)

**Un laboratorio de SQL, con una base de datos real en el navegador**

![Consulta SQL correcta, con su tabla de resultados](docs/img/sql.png)

**Labs: 18 laboratorios guiados y 53 prácticas cortas**

![Página de laboratorios, con dos por nivel y las prácticas de cada sección](docs/img/labs.png)

**Dentro de un laboratorio: un limitador de peticiones en Go, comprobado**

![Programa correcto, con la memoria y lo que mostró en pantalla](docs/img/laboratorio.png)

**Simuladores: mueves las piezas, ves qué pasa y cumples una misión**

![Simulador de red: dos paquetes se pierden y se envían otra vez](docs/img/simulador-red.png)

![Simulador de ordenamiento, a mitad de camino, con sus comparaciones](docs/img/simulador-ordenar.png)

**Apuntes, error común, simulador y caso real en la página de cada sección**

![Apuntes de la sección 5.5 y el caso de Therac-25](docs/img/apuntes.png)

**Biblioteca: más de 400 recursos con búsqueda, glosario y casos reales**

![Biblioteca, buscando recursos sobre redes](docs/img/biblioteca.png)

**Quizzes: por sección, por nivel y de todo el curso**

![Lista de quizzes con el mejor resultado de cada uno](docs/img/quizzes.png)

**Proyectos: nueve, uno por nivel**

![Lista de proyectos con su nivel y las horas que toman](docs/img/proyectos.png)

**Un proyecto evaluado: qué pasó, qué falló y por qué**

![Proyecto de control de gastos con 4 de 5 requisitos aprobados](docs/img/proyecto.png)

**En el teléfono**

| La sección | Cada respuesta | El resultado |
| --- | --- | --- |
| ![Actividades de la sección 5.1](docs/img/seccion.png) | ![Respuesta incorrecta, con la respuesta correcta al lado](docs/img/respuesta.png) | ![Evaluación con 20 %, pregunta por pregunta](docs/img/resultado.png) |

| El taller libre | Los quizzes | Un proyecto evaluado |
| --- | --- | --- |
| ![Programa propio, con la memoria y la pantalla](docs/img/taller.png) | ![Quizzes del nivel 1 con sus resultados](docs/img/quizzes-telefono.png) | ![Requisitos del proyecto, aprobados y por corregir](docs/img/proyecto-telefono.png) |

| Un simulador | El glosario |
| --- | --- |
| ![Ramas de Git con un commit de unión](docs/img/simulador-telefono.png) | ![Términos en español, inglés y chino](docs/img/glosario-telefono.png) |

## Qué tiene hoy

| | |
| --- | --- |
| Curso completo | 9 niveles y 53 secciones, todas con contenido y biblioteca |
| En cada sección | Lecciones, práctica, análisis y diseño, y evaluación. También un examen para adelantarla |
| Labs | 18 laboratorios guiados, dos por nivel, y las 53 prácticas de las secciones. También un taller libre para escribir lo que quieras |
| Simuladores | 17 visuales y animados, por lo menos uno por nivel: Git, árboles, ordenamiento, Flexbox, ciclo de eventos, compuertas, procesador, red, hilos, balanceador, caché, aprendizaje de un modelo, búsqueda por significado y más. Cada uno tiene una misión que se comprueba sola |
| Apuntes | Tres ideas clave y el error más común de cada una de las 53 secciones |
| Casos reales | 27 cosas que pasaron de verdad, cada una con su fuente: Ariane 5, Heartbleed, GitLab, Therac-25, xz |
| Biblioteca | Más de 400 libros, cursos, videos, herramientas y documentos, con búsqueda y filtros. Los enlaces se revisan cada semana |
| Glosario | 92 términos en los tres idiomas, con tarjetas para practicar |
| Repaso | Lo que fallas en lecciones y labs vuelve ese día, a los 3 días y a los 7 |
| Quizzes | 53 por sección, 9 por nivel y uno de todo el curso. Las preguntas cambian cada vez |
| Proyectos | 9, uno por nivel, evaluados automáticamente desde tu GitHub |
| Ejercicios | 897 con calificación. De ellos, 178 son de escribir código, páginas web o consultas SQL |
| Idiomas | Español, inglés y chino |
| Lenguajes | Python, JavaScript, Java, C++, Go y Rust |
| Aprobar | 70 % en la evaluación de una sección, 80 % en el examen para adelantarla |
| Progreso | Resultados y perfil, guardados en tu navegador |

### Cómo se evalúan los proyectos

Cada proyecto dice qué debe hacer tu programa y da un ejemplo. Lo construyes en tu computador, con el lenguaje que quieras, y lo subes a un repositorio público.

1. Agregas `run.sh`, que ejecuta tu programa.
2. Agregas un archivo de diez líneas en `.github/workflows/`, que la página te da listo para copiar.
3. En cada `git push`, GitHub Actions prueba tu programa con casos reales: entradas raras, servidores que se caen, 50 peticiones a la vez.
4. En la página escribes tu repositorio y ves qué requisitos pasaron, cuáles no y por qué.

La página solo lee datos públicos: no pide tu cuenta ni tu clave. También puedes evaluarlo sin subirlo, con Node.js 22:

```bash
node projects/grade.mjs expenses ../mi-proyecto
```

En `projects/example/` hay un proyecto resuelto, que se evalúa solo en este repositorio.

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
| `pnpm check:pages` | Comprobar en Chrome los ejercicios de páginas web |
| `pnpm walk` | Recorrer el curso completo en Chrome, a tamaño de teléfono. Necesita tener abierto `pnpm exec vite preview` |
| `pnpm walk:sims` | Resolver en Chrome la misión de cada simulador. También necesita `pnpm exec vite preview` |
| `pnpm check:links` | Abrir todos los enlaces de la biblioteca y comprobar que las fuentes de los casos reales todavía dicen lo que se cita |
| `pnpm screenshots` | Volver a tomar las imágenes de este README. Necesita Chrome y tener abierto `pnpm exec vite preview` |

### Publicar tu propia copia

1. Haz un fork del repositorio.
2. En **Settings > Pages**, elige **GitHub Actions** como fuente.
3. En la pestaña **Actions**, activa los flujos y ejecuta **Site**.
4. Para que los proyectos se evalúen con tu copia, cambia `COURSE` en `src/content/projects.ts` y el repositorio en `.github/workflows/grade.yml`.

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

Los ejercicios de HTML, CSS y JavaScript se abren en un marco aislado. Los de SQL usan [sql.js](https://sql.js.org), que es SQLite dentro del navegador.

| Carpeta | Contenido |
| --- | --- |
| `src/lang/` | Lenguaje de las lecciones: escribir, leer, revisar, ejecutar y calificar |
| `src/content/` | La ruta con su biblioteca y las secciones escritas |
| `src/sims/` | Simuladores: el cálculo en `logic.ts` y el dibujo en `views.tsx` |
| `src/game/` | Progreso, resultados y lectura de evaluaciones en GitHub |
| `projects/` | Evaluador de los proyectos y un ejemplo resuelto |
| `src/ui/` | Pantallas, diagramas, el editor y los textos |
| `tests/` | Pruebas de cada ejercicio |
| `scripts/` | Comparación con compiladores reales, recorrido del curso e imágenes del README |

### Límites del simulador

El simulador entiende una parte común a los seis lenguajes: variables, operaciones, condiciones, ciclos, funciones y listas. No tiene diccionarios, clases, `break` ni bibliotecas. No reemplaza a un compilador: para los proyectos de cada nivel necesitas instalar el lenguaje en tu computador.

## Aportar

**Una lección o un ejercicio.** El contenido está en `src/content/sections/`, un archivo por nivel. Las funciones para escribirlo están en `src/content/write.ts` y los tipos de ejercicio en `src/content/types.ts`. Si agregas código, compáralo con los compiladores reales: `pnpm check:compilers all 4.1`.

**Un laboratorio.** Están en `src/content/labs.ts`. Cada paso empieza donde terminó el anterior. Compruébalo con `pnpm check:compilers all labs` y `pnpm walk labs`.

**Un simulador.** Su texto va en `src/content/sims.ts`. Agrega en `scripts/walk-sims.ts` los pasos que resuelven su misión y compruébalo con `pnpm walk:sims`.

**Un recurso o un caso real.** Están en `src/content/library.ts` y `src/content/cases.ts`. Un caso lleva su fuente y las palabras que deben aparecer en ella. Compruébalo con `pnpm check:links`.

**Un proyecto.** Lo que se explica está en `src/content/projects.ts` y lo que se comprueba, en `projects/checks.mjs`. Las pruebas revisan que coincidan.

**Un idioma.** Agrégalo a `LOCALES` en `src/content/types.ts`. TypeScript señala cada texto que falta traducir.

**Un lenguaje de programación.** Agrégalo a `LANGS` en `src/lang/ast.ts` y enséñale su forma a `print.ts`, `parse.ts` y `check.ts`.

Antes de proponer un cambio, ejecuta `pnpm test` y `pnpm build`.

## Estado

Es una primera versión completa. Falta:

- Que personas expertas revisen las lecciones, y que alguien que hable chino revise esa traducción.
- Que los proyectos los use gente real: la evaluación está probada con soluciones propias, no con las de estudiantes.

## Planes a futuro

- Trabajar más el diseño y las animaciones
- Servicio web con registro, para seguir tu progreso desde cualquier dispositivo
- Más proyectos por nivel
- Ejecución real de código, con las bibliotecas de cada lenguaje
- Más idiomas

## Inspiración

El orden de los temas se apoya en planes de estudio abiertos como [OSSU Computer Science](https://github.com/ossu/computer-science). Los materiales de cada sección están enlazados en la página y pertenecen a sus autores.
