# open-ing-soft

**Software engineering, from zero to production.** An open, interactive and animated course that starts with what a variable is and goes all the way to architecture, production and AI agents.

**Website:** https://anidroid1184.github.io/open-ing-soft/

![Home screen: the nine levels of the course, stacked like layers](docs/img/inicio.png)

_The course is available in Spanish, English and Chinese, with the programming language you choose. The screenshots below are from the Spanish version._

## Why it exists

Learning software engineering on your own usually means jumping between separate courses, without knowing what comes next or what is missing. This project wants to bring together in a single path what is scattered today: programming, testing, designing, analyzing a problem, deciding on an architecture and taking something to production.

- **From scratch.** The first lesson assumes nothing.
- **Your way.** You choose the language you read and the programming language, and you can change them whenever you want.
- **You always know how you are doing.** Each answer says whether it is right or wrong and why, and each section ends with a graded assessment.
- **Without repeating what you already know.** Each section has an exam to skip it.
- **Thinking, not just typing.** Each section includes an analysis and design exercise.
- **Open.** The library links to free material. Paid books appear only by name.

It is not a university, it does not represent one and it does not grant degrees.

## What it looks like

**The curriculum, with its nine levels**

![Level 8, AI and agents, with its sections](docs/img/nivel.png)

**A lesson: the program advances line by line and you see the memory**

![Binary search in Rust, running step by step](docs/img/leccion.png)

**A SQL lab, with a real database in the browser**

![A correct SQL query, with its table of results](docs/img/sql.png)

**Labs: 18 guided labs and 53 short exercises**

![Labs page, with two per level and the exercises of each section](docs/img/labs.png)

**Inside a lab: a rate limiter in Go, checked**

![A correct program, with the memory and what it printed on screen](docs/img/laboratorio.png)

**Simulators: move the pieces, see what happens and complete a mission**

![Network simulator: two packets are lost and sent again](docs/img/simulador-red.png)

![Sorting simulator, halfway through, with its comparisons](docs/img/simulador-ordenar.png)

**Notes, a common mistake, a simulator and a real case on the page of each section**

![Notes of section 5.5 and the Therac-25 case](docs/img/apuntes.png)

**Library: more than 400 resources with search, a glossary and real cases**

![Library, searching for resources about networks](docs/img/biblioteca.png)

**Quizzes: by section, by level and for the whole course**

![List of quizzes with the best result of each one](docs/img/quizzes.png)

**Projects: nine, one per level**

![List of projects with their level and the hours they take](docs/img/proyectos.png)

**A graded project: what happened, what failed and why**

![Expense tracker project with 4 of 5 requirements passed](docs/img/proyecto.png)

**On a phone**

| The section | Each answer | The result |
| --- | --- | --- |
| ![Activities of section 5.1](docs/img/seccion.png) | ![A wrong answer, with the right one next to it](docs/img/respuesta.png) | ![An assessment with 20%, question by question](docs/img/resultado.png) |

| The free workshop | The quizzes | A graded project |
| --- | --- | --- |
| ![Your own program, with the memory and the screen](docs/img/taller.png) | ![Level 1 quizzes with their results](docs/img/quizzes-telefono.png) | ![Project requirements, passed and to be fixed](docs/img/proyecto-telefono.png) |

| A simulator | The glossary |
| --- | --- |
| ![Git branches with a merge commit](docs/img/simulador-telefono.png) | ![Terms in Spanish, English and Chinese](docs/img/glosario-telefono.png) |

## What it has today

| | |
| --- | --- |
| Full course | 9 levels and 53 sections, all with content and a library |
| In each section | Lessons, practice, analysis and design, and an assessment. Also an exam to skip it |
| Labs | 18 guided labs, two per level, and the 53 exercises of the sections. Also a free workshop to write whatever you want |
| Simulators | 17 visual and animated ones, at least one per level: Git, trees, sorting, Flexbox, event loop, logic gates, processor, network, threads, load balancer, cache, a model learning, search by meaning and more. Each one has a mission that checks itself |
| Notes | Three key ideas and the most common mistake of each of the 53 sections |
| Real cases | 27 things that really happened, each with its source: Ariane 5, Heartbleed, GitLab, Therac-25, xz |
| Library | More than 400 books, courses, videos, tools and documents, with search and filters. The links are checked every week |
| Glossary | 92 terms in the three languages, with cards to practice |
| Review | What you get wrong in lessons and labs comes back that day, after 3 days and after 7 |
| Quizzes | 53 by section, 9 by level and one for the whole course. The questions change every time |
| Projects | 9, one per level, graded automatically from your GitHub |
| Exercises | 897 with grading. Of those, 178 ask you to write code, web pages or SQL queries |
| Languages | Spanish, English and Chinese |
| Programming languages | Python, JavaScript, Java, C++, Go and Rust |
| Passing | 70% in the assessment of a section, 80% in the exam to skip it |
| Progress | Results and profile, saved in your browser |

### How projects are graded

Each project says what your program must do and gives an example. You build it on your computer, in the language you want, and push it to a public repository.

1. You add `run.sh`, which runs your program.
2. You add a ten-line file in `.github/workflows/`, which the page gives you ready to copy.
3. On every `git push`, GitHub Actions tests your program with real cases: odd inputs, servers that go down, 50 requests at once.
4. On the page you enter your repository and see which requirements passed, which did not and why.

The page only reads public data: it does not ask for your account or your password. You can also grade it without pushing, with Node.js 22:

```bash
node projects/grade.mjs expenses ../my-project
```

In `projects/example/` there is a solved project, which is graded on its own in this repository.

### The path

1. **First steps:** variables, decisions, loops, functions, lists, files and errors
2. **The craft:** terminal, Git and GitHub, debugging, tests, readable code
3. **Programming well:** objects, functional programming, types, data structures, algorithms
4. **Web, data and frameworks:** HTML and CSS, APIs, SQL, sessions, interface and server frameworks
5. **Under the hood:** processor, memory and C, operating systems, networks, concurrency
6. **Analysis and design:** requirements, modeling, patterns, testing strategy, estimation
7. **Architecture and production:** styles, distributed systems, continuous delivery, security, performance
8. **AI and agents:** language models, RAG, tools, architecture and evaluation of agents
9. **Specialty and final project:** ethics, specialty, open source and final project

## Clone, install and run

You need [Git](https://git-scm.com), [Node.js](https://nodejs.org) 22 or later and pnpm 10 (`npm install -g pnpm@10`).

```bash
git clone https://github.com/anidroid1184/open-ing-soft.git
cd open-ing-soft
pnpm install
pnpm dev
```

Open the address that appears in the terminal, usually http://localhost:5173.

| Command | What it is for |
| --- | --- |
| `pnpm dev` | Work and see the changes instantly |
| `pnpm test` | Solve every exercise in the 3 languages and the 6 programming languages |
| `pnpm build` | Check the types and leave the page ready in `dist/` |
| `pnpm check:compilers` | Compare the simulator with the real compilers. Needs `python3`, `node`, `java`, `g++`, `go` and `rustc`. For just one: `pnpm check:compilers rust` |
| `pnpm check:pages` | Check the web page exercises in Chrome |
| `pnpm walk` | Go through the whole course in Chrome, at phone size. Needs `pnpm exec vite preview` running |
| `pnpm walk:sims` | Solve the mission of each simulator in Chrome. Also needs `pnpm exec vite preview` |
| `pnpm check:links` | Open every link of the library and check that the sources of the real cases still say what is quoted |
| `pnpm screenshots` | Take the images of this README again. Needs Chrome and `pnpm exec vite preview` running |

### Publish your own copy

1. Fork the repository.
2. In **Settings > Pages**, choose **GitHub Actions** as the source.
3. In the **Actions** tab, enable the workflows and run **Site**.
4. For projects to be graded with your copy, change `COURSE` in `src/content/projects.ts` and the repository in `.github/workflows/grade.yml`.

From then on, every change to `main` goes through the tests and is published on its own.

## How it works

Each program in a lesson is written **only once**, in a small language made for this project. Everything comes from there:

```
lesson ──> program in the chosen language ──> screen
                                                │
         the student's code <───────────────────┘
                    │
                    ├─ is read                  (src/lang/parse.ts)
                    ├─ is checked               (src/lang/check.ts)
                    └─ is run line by line      (src/lang/run.ts)
```

That is why the same lesson works for six languages, runs on a phone without installing anything and can show the memory at each step. No code leaves the browser.

The HTML, CSS and JavaScript exercises open in an isolated frame. The SQL ones use [sql.js](https://sql.js.org), which is SQLite inside the browser.

| Folder | Contents |
| --- | --- |
| `src/lang/` | The language of the lessons: write, read, check, run and grade |
| `src/content/` | The path with its library, and the written sections |
| `src/sims/` | Simulators: the calculations in `logic.ts` and the drawing in `views.tsx` |
| `src/game/` | Progress, results and reading grades from GitHub |
| `projects/` | The project grader and a solved example |
| `src/ui/` | Screens, diagrams, the editor and the texts |
| `tests/` | Tests of every exercise |
| `scripts/` | Comparison with real compilers, course walkthrough and README images |

### Limits of the simulator

The simulator understands a part that the six languages have in common: variables, operations, conditions, loops, functions and lists. It has no dictionaries, classes, `break` or libraries. It does not replace a compiler: for the projects of each level you need to install the language on your computer.

## Contributing

Every change goes through a pull request with automatic checks: commit messages, versions, secrets, vulnerable packages and code analysis. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rules and [SECURITY.md](SECURITY.md) how to report a vulnerability.

**A lesson or an exercise.** The content is in `src/content/sections/`, one file per level. The functions to write it are in `src/content/write.ts` and the kinds of exercise in `src/content/types.ts`. If you add code, compare it with the real compilers: `pnpm check:compilers all 4.1`.

**A lab.** They are in `src/content/labs.ts`. Each step starts where the previous one ended. Check it with `pnpm check:compilers all labs` and `pnpm walk labs`.

**A simulator.** Its text goes in `src/content/sims.ts`. Add the steps that solve its mission to `scripts/walk-sims.ts` and check it with `pnpm walk:sims`.

**A resource or a real case.** They are in `src/content/library.ts` and `src/content/cases.ts`. A case carries its source and the words that must appear in it. Check it with `pnpm check:links`.

**A project.** What is explained is in `src/content/projects.ts` and what is checked is in `projects/checks.mjs`. The tests make sure they match.

**A language.** Add it to `LOCALES` in `src/content/types.ts`. TypeScript points out each text that still needs translating.

**A programming language.** Add it to `LANGS` in `src/lang/ast.ts` and teach its form to `print.ts`, `parse.ts` and `check.ts`.

Before proposing a change, run `pnpm test` and `pnpm build`.

## Status

This is a complete first version. Still missing:

- Experts to review the lessons, and a Chinese speaker to review that translation.
- Real people using the projects: grading has been tested with our own solutions, not with students'.

## Roadmap

- Keep working on the design and the animations
- A web service with sign-up, to follow your progress from any device
- More projects per level
- Real code execution, with the libraries of each language
- More languages

## Inspiration

The order of the topics draws on open curricula such as [OSSU Computer Science](https://github.com/ossu/computer-science). The materials of each section are linked on the page and belong to their authors.
