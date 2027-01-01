import { tx, type Text } from './types.ts'

export type Kind = 'book' | 'course' | 'docs' | 'video' | 'article' | 'practice' | 'tool' | 'paper' | 'repo'
export type Book = { title: string; url?: string; part?: Text; lang?: 'es' | 'zh'; kind?: Kind }
export type Section = { id: string; title: Text; about: Text; library: Book[] }
export type Level = { id: number; title: Text; project: Text; scene: SceneName; sections: Section[] }
export type SceneName = 'dawn' | 'workshop' | 'library' | 'harbour' | 'cave' | 'studio' | 'city' | 'robots' | 'summit'

const free = (title: string, url: string, part?: Text, lang?: 'es' | 'zh'): Book => ({ title, url, part, lang })
/** Paid books are listed by name only. */
const paid = (title: string): Book => ({ title })
const ch = (n: string) => tx(`cap. ${n}`, `ch. ${n}`, `第 ${n} 章`)
const part = (n: string) => tx(`parte ${n}`, `part ${n}`, `第 ${n} 部分`)

const automate = (n: string) => free('Automate the Boring Stuff with Python', 'https://automatetheboringstuff.com/3e/', ch(n))
const pyTutorial = (n: string) => free('Tutorial de Python', 'https://docs.python.org/es/3/tutorial/', ch(n), 'es')
const eloquent = (p: Text) => free('Eloquent JavaScript', 'https://www.eloquentjavascript.es', p, 'es')
const fullstack = (n: string) => free('Full Stack Open', 'https://fullstackopen.com/en/', part(n))
const missing = (n: string) => free('The Missing Semester', 'https://missing.csail.mit.edu/', tx(`clase ${n}`, `lecture ${n}`, `第 ${n} 讲`))
const mit6005 = (p: Text) => free('MIT 6.005 Software Construction', 'https://ocw.mit.edu/courses/6-005-software-construction-spring-2016/', p)
const ostep = (p: Text) => free('Operating Systems: Three Easy Pieces', 'https://pages.cs.wisc.edu/~remzi/OSTEP/', p)
const dive = (p: Text) => free('Dive Into Systems', 'https://diveintosystems.org', p)
const google = (p: Text) => free('Software Engineering at Google', 'https://abseil.io/resources/swe-book', p)

export const LEVELS: Level[] = [
  {
    id: 1, scene: 'dawn', title: tx('Primeros pasos', 'First steps', '第一步'), project: tx('Control de gastos en consola', 'Expense tracker in the console', '控制台记账本'),
    sections: [
      { id: '1.1', title: tx('Programas y variables', 'Programs and variables', '程序与变量'), about: tx('Dar instrucciones y guardar datos', 'Give instructions and store data', '下达指令并保存数据'), library: [free('CS50x', 'https://cs50.harvard.edu/x/', tx('semana 0', 'week 0', '第 0 周')), automate('1'), pyTutorial('3'), paid('Python Crash Course')] },
      { id: '1.2', title: tx('Decisiones', 'Decisions', '条件判断'), about: tx('Que el programa elija un camino', 'Let the program choose a way', '让程序选择道路'), library: [automate('2'), pyTutorial('4'), paid('Python Crash Course')] },
      { id: '1.3', title: tx('Ciclos', 'Loops', '循环'), about: tx('Repetir sin copiar y pegar', 'Repeat without copy and paste', '不用复制粘贴地重复'), library: [automate('3'), eloquent(tx('estructura de un programa', 'program structure', '程序结构')), paid('Head First Programming')] },
      { id: '1.4', title: tx('Funciones', 'Functions', '函数'), about: tx('Ponerle nombre a una tarea', 'Give a task a name', '给任务起名字'), library: [automate('4'), eloquent(tx('funciones', 'functions', '函数')), paid('Head First Programming')] },
      { id: '1.5', title: tx('Listas y diccionarios', 'Lists and dictionaries', '列表和字典'), about: tx('Guardar muchos datos juntos', 'Keep many values together', '把许多数据放在一起'), library: [automate('6, 7'), pyTutorial('5'), paid('Python Crash Course')] },
      { id: '1.6', title: tx('Texto, archivos y errores', 'Text, files and errors', '文本、文件与错误'), about: tx('Leer, guardar y no caerse', 'Read, save and survive failures', '读取、保存、不崩溃'), library: [automate('8, 10'), pyTutorial('7, 8'), paid('Fluent Python')] },
    ],
  },
  {
    id: 2, scene: 'workshop', title: tx('El oficio', 'The craft', '手艺'), project: tx('Herramienta de consola con pruebas y README', 'Command line tool with tests and a README', '带测试和 README 的命令行工具'),
    sections: [
      { id: '2.1', title: tx('Terminal y Linux', 'Terminal and Linux', '终端与 Linux'), about: tx('Hablarle al computador sin ratón', 'Talk to the computer without a mouse', '不用鼠标与计算机对话'), library: [missing('1, 2'), free('The Linux Command Line', 'https://linuxcommand.org/tlcl.php'), paid('How Linux Works')] },
      { id: '2.2', title: tx('Git y GitHub', 'Git and GitHub', 'Git 与 GitHub'), about: tx('La máquina del tiempo de tu código', 'A time machine for your code', '代码的时光机'), library: [free('Pro Git', 'https://git-scm.com/book/es/v2', ch('1, 2, 3, 6'), 'es'), free('Learn Git Branching', 'https://learngitbranching.js.org/')] },
      { id: '2.3', title: tx('Depurar', 'Debugging', '调试'), about: tx('Encontrar el error sin adivinar', 'Find the bug without guessing', '不靠猜测找到错误'), library: [missing('4'), free('The Debugging Book', 'https://www.debuggingbook.org/'), paid('Debugging, David Agans')] },
      { id: '2.4', title: tx('Primeras pruebas', 'First tests', '初识测试'), about: tx('Código que revisa tu código', 'Code that checks your code', '检查代码的代码'), library: [mit6005(tx('pruebas', 'testing', '测试')), paid('Test Driven Development: By Example')] },
      { id: '2.5', title: tx('Código legible y revisión', 'Readable code and reviews', '可读代码与评审'), about: tx('Escribir para la próxima persona', 'Write for the next person', '为下一个人而写'), library: [free('Google Engineering Practices', 'https://github.com/google/eng-practices'), missing('9'), paid('Code Complete'), paid('The Pragmatic Programmer')] },
    ],
  },
  {
    id: 3, scene: 'library', title: tx('Programar bien', 'Programming well', '写好程序'), project: tx('Buscador de texto con índice propio', 'Text search engine with its own index', '自建索引的文本搜索引擎'),
    sections: [
      { id: '3.1', title: tx('Objetos', 'Objects', '对象'), about: tx('Datos y acciones en una pieza', 'Data and actions in one piece', '数据与行为合为一体'), library: [mit6005(tx('tipos abstractos', 'abstract data types', '抽象数据类型')), paid('Head First Object-Oriented Analysis and Design')] },
      { id: '3.2', title: tx('Programación funcional', 'Functional programming', '函数式编程'), about: tx('Transformar sin efectos sorpresa', 'Transform without surprises', '没有意外的转换'), library: [free('Composing Programs', 'https://composingprograms.com/3ed/', ch('1')), eloquent(tx('funciones de orden superior', 'higher-order functions', '高阶函数')), paid('Grokking Simplicity')] },
      { id: '3.3', title: tx('Tipos y contratos', 'Types and contracts', '类型与契约'), about: tx('Promesas que el código cumple', 'Promises that code keeps', '代码遵守的承诺'), library: [mit6005(tx('especificaciones', 'specifications', '规格说明')), fullstack('9'), paid('Effective TypeScript')] },
      { id: '3.4', title: tx('Estructuras de datos', 'Data structures', '数据结构'), about: tx('Pilas, colas, árboles y tablas', 'Stacks, queues, trees and tables', '栈、队列、树和表'), library: [free('Hello Algo (Hello 算法)', 'https://www.hello-algo.com/', undefined, 'zh'), free('Open Data Structures', 'https://opendatastructures.org'), paid('Grokking Algorithms')] },
      { id: '3.5', title: tx('Algoritmos y complejidad', 'Algorithms and complexity', '算法与复杂度'), about: tx('Por qué uno tarda más que otro', 'Why one takes longer than another', '为什么有的更慢'), library: [free('Algorithms, Jeff Erickson', 'https://jeffe.cs.illinois.edu/teaching/algorithms/'), free('Algoritmos en JavaScript', 'https://github.com/trekhleb/javascript-algorithms/blob/master/README.es-ES.md', undefined, 'es'), paid('Introduction to Algorithms')] },
      { id: '3.6', title: tx('Matemática discreta', 'Discrete mathematics', '离散数学'), about: tx('Lógica, conjuntos y grafos', 'Logic, sets and graphs', '逻辑、集合与图'), library: [free('MIT 6.042J', 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/'), paid('Concrete Mathematics')] },
    ],
  },
  {
    id: 4, scene: 'harbour', title: tx('Web, datos y frameworks', 'Web, data and frameworks', 'Web、数据与框架'), project: tx('Aplicación web completa y publicada', 'A complete, published web app', '一个完整上线的 Web 应用'),
    sections: [
      { id: '4.1', title: tx('HTML, CSS y accesibilidad', 'HTML, CSS and accessibility', 'HTML、CSS 与无障碍'), about: tx('Páginas que todos pueden usar', 'Pages everyone can use', '人人可用的网页'), library: [free('MDN', 'https://developer.mozilla.org/es/docs/Learn_web_development', undefined, 'es'), free('W3C, accesibilidad', 'https://www.w3.org/WAI/fundamentals/accessibility-intro/es', undefined, 'es'), paid("Don't Make Me Think")] },
      { id: '4.2', title: tx('JavaScript en el navegador', 'JavaScript in the browser', '浏览器中的 JavaScript'), about: tx('Darle vida a la página', 'Bring the page to life', '让网页动起来'), library: [free('JavaScript.info', 'https://es.javascript.info/', part('2'), 'es'), free("You Don't Know JS", 'https://github.com/getify/You-Dont-Know-JS'), paid('JavaScript: The Definitive Guide')] },
      { id: '4.3', title: tx('HTTP y APIs', 'HTTP and APIs', 'HTTP 与 API'), about: tx('Cómo conversan dos programas', 'How two programs talk', '两个程序如何交谈'), library: [fullstack('0, 2, 3'), paid('RESTful Web APIs')] },
      { id: '4.4', title: tx('SQL y modelado', 'SQL and modelling', 'SQL 与建模'), about: tx('Guardar bien para encontrar rápido', 'Store well to find fast', '存得好，找得快'), library: [free('SQLBolt', 'https://sqlbolt.com/'), free('Database Design', 'https://opentextbc.ca/dbdesign01/'), free('Use The Index, Luke', 'https://use-the-index-luke.com/es', undefined, 'es'), paid('Database System Concepts')] },
      { id: '4.5', title: tx('Usuarios y sesiones', 'Users and sessions', '用户与会话'), about: tx('Saber quién es quién, sin riesgos', 'Know who is who, safely', '安全地识别用户'), library: [fullstack('4'), free('OWASP Top 10', 'https://owasp.org/www-project-top-ten/'), paid('Web Application Security')] },
      { id: '4.6', title: tx('Frameworks de interfaz', 'Interface frameworks', '前端框架'), about: tx('React, Vue, Svelte y sus ideas', 'React, Vue, Svelte and their ideas', 'React、Vue、Svelte 及其思想'), library: [free('React', 'https://es.react.dev/learn', undefined, 'es'), fullstack('1, 5, 6'), paid('Learning React')] },
      { id: '4.7', title: tx('Frameworks de servidor', 'Server frameworks', '后端框架'), about: tx('FastAPI, Express, Spring, Gin y Axum', 'FastAPI, Express, Spring, Gin and Axum', 'FastAPI、Express、Spring、Gin 和 Axum'), library: [free('FastAPI', 'https://fastapi.tiangolo.com/es/tutorial/', undefined, 'es'), free('Spring', 'https://spring.io/guides/gs/rest-service'), free('RealWorld', 'https://github.com/realworld-apps/realworld'), paid('Spring in Action')] },
    ],
  },
  {
    id: 5, scene: 'cave', title: tx('Por debajo', 'Under the hood', '深入底层'), project: tx('Servidor HTTP hecho desde cero', 'An HTTP server from scratch', '从零写一个 HTTP 服务器'),
    sections: [
      { id: '5.1', title: tx('De la compuerta al procesador', 'From gates to processor', '从逻辑门到处理器'), about: tx('Construir un computador por piezas', 'Build a computer piece by piece', '一块一块搭出计算机'), library: [free('Nand to Tetris', 'https://www.nand2tetris.org/'), paid('Code, Charles Petzold')] },
      { id: '5.2', title: tx('Memoria y C', 'Memory and C', '内存与 C'), about: tx('Dónde viven de verdad las variables', 'Where variables really live', '变量真正住在哪里'), library: [dive(tx('C y arquitectura', 'C and architecture', 'C 与体系结构')), free("Beej's Guide to C", 'https://beej.us/guide/bgc/'), paid("Computer Systems: A Programmer's Perspective")] },
      { id: '5.3', title: tx('Sistemas operativos', 'Operating systems', '操作系统'), about: tx('Quién reparte el procesador', 'Who shares out the processor', '谁来分配处理器'), library: [ostep(tx('virtualización y persistencia', 'virtualization and persistence', '虚拟化与持久化')), paid('Modern Operating Systems')] },
      { id: '5.4', title: tx('Redes', 'Networks', '网络'), about: tx('El viaje de un paquete', 'The journey of a packet', '数据包的旅程'), library: [free("Beej's Guide to Network Programming", 'https://beej.us/guide/bgnet/'), free('Kurose & Ross', 'https://gaia.cs.umass.edu/kurose_ross/online_lectures.htm'), paid('Computer Networking: A Top-Down Approach')] },
      { id: '5.5', title: tx('Concurrencia', 'Concurrency', '并发'), about: tx('Muchas cosas a la vez, sin choques', 'Many things at once, no crashes', '同时做许多事而不冲突'), library: [ostep(tx('concurrencia', 'concurrency', '并发')), dive(tx('computación paralela', 'parallel computing', '并行计算')), paid('Java Concurrency in Practice')] },
    ],
  },
  {
    id: 6, scene: 'studio', title: tx('Análisis y diseño', 'Analysis and design', '分析与设计'), project: tx('Rescatar un sistema heredado sin romperlo', 'Rescue a legacy system without breaking it', '拯救遗留系统而不弄坏它'),
    sections: [
      { id: '6.1', title: tx('Requisitos', 'Requirements', '需求'), about: tx('Entender el problema antes del código', 'Understand the problem before the code', '先理解问题再写代码'), library: [free('SWEBOK 4', 'https://computer.org/education/bodies-of-knowledge/software-engineering/v4'), paid('User Story Mapping'), paid('Software Requirements')] },
      { id: '6.2', title: tx('Modelado y diagramas', 'Modelling and diagrams', '建模与图'), about: tx('Dibujar un sistema para pensarlo', 'Draw a system to think about it', '画出系统来思考'), library: [free('C4', 'https://c4model.com/'), free('DDD Reference', 'https://www.domainlanguage.com/ddd/reference'), paid('Domain-Driven Design')] },
      { id: '6.3', title: tx('Principios y patrones', 'Principles and patterns', '原则与模式'), about: tx('Soluciones con nombre propio', 'Solutions with a name', '有名字的解决方案'), library: [free('Refactoring.Guru', 'https://refactoring.guru/es/design-patterns/catalog', undefined, 'es'), paid('Design Patterns'), paid('A Philosophy of Software Design')] },
      { id: '6.4', title: tx('Estrategia de pruebas', 'Testing strategy', '测试策略'), about: tx('Qué probar, cuánto y dónde', 'What to test, how much and where', '测什么、测多少、在哪测'), library: [free('The Practical Test Pyramid', 'https://martinfowler.com/articles/practical-test-pyramid.html'), google(tx('capítulos de pruebas', 'testing chapters', '测试章节')), paid('Unit Testing Principles, Practices, and Patterns')] },
      { id: '6.5', title: tx('Refactorizar y mantener', 'Refactoring and maintenance', '重构与维护'), about: tx('Mejorar sin cambiar lo que hace', 'Improve without changing what it does', '改进而不改变行为'), library: [free('Refactoring.Guru', 'https://refactoring.guru/es/refactoring'), paid('Refactoring'), paid('Working Effectively with Legacy Code')] },
      { id: '6.6', title: tx('Equipo, estimación y costos', 'Team, estimates and costs', '团队、估算与成本'), about: tx('Construir con otras personas', 'Build with other people', '与他人一起构建'), library: [free('Scrum Guide', 'https://scrumguides.org/'), google(tx('cultura', 'culture', '文化')), paid('The Mythical Man-Month'), paid('Software Estimation')] },
    ],
  },
  {
    id: 7, scene: 'city', title: tx('Arquitectura y producción', 'Architecture and production', '架构与生产'), project: tx('Llevar tu app a producción y soportar una falla', 'Take your app to production and survive a failure', '把应用部署上线并扛住故障'),
    sections: [
      { id: '7.1', title: tx('Pensar la arquitectura', 'Thinking about architecture', '架构思维'), about: tx('Decidir lo que cuesta cambiar', 'Decide what is costly to change', '决定那些难以更改的事'), library: [free('Software Architecture Guide', 'https://martinfowler.com/architecture/'), free('Architecture decision records', 'https://github.com/architecture-decision-record/architecture-decision-record'), paid('Fundamentals of Software Architecture')] },
      { id: '7.2', title: tx('Estilos de arquitectura', 'Architecture styles', '架构风格'), about: tx('Capas, hexagonal, eventos, microservicios', 'Layers, hexagonal, events, microservices', '分层、六边形、事件、微服务'), library: [free('The Architecture of Open Source Applications', 'https://aosabook.org/en/index.html'), free('roadmap.sh', 'https://roadmap.sh/software-design-architecture'), paid('Clean Architecture'), paid('Building Microservices')] },
      { id: '7.3', title: tx('Sistemas distribuidos', 'Distributed systems', '分布式系统'), about: tx('Muchas máquinas, una sola verdad', 'Many machines, one truth', '许多机器，一个真相'), library: [free('System Design Primer', 'https://github.com/donnemartin/system-design-primer'), free('MIT 6.5840', 'https://pdos.csail.mit.edu/6.824/'), paid('Designing Data-Intensive Applications')] },
      { id: '7.4', title: tx('Contenedores y entrega continua', 'Containers and delivery', '容器与持续交付'), about: tx('Publicar diez veces al día', 'Ship ten times a day', '每天发布十次'), library: [free('The Twelve-Factor App', 'https://12factor.net/'), free('Docker', 'https://docs.docker.com/get-started/'), fullstack('11, 12'), paid('Continuous Delivery'), paid('Accelerate')] },
      { id: '7.5', title: tx('Observar y operar', 'Observe and operate', '观测与运维'), about: tx('Enterarte antes que tus usuarios', 'Find out before your users do', '比用户更早知道问题'), library: [free('Site Reliability Engineering', 'https://sre.google/sre-book/table-of-contents/', ch('4, 6')), free('SRE Workbook', 'https://sre.google/workbook/table-of-contents/'), paid('Release It!')] },
      { id: '7.6', title: tx('Seguridad', 'Security', '安全'), about: tx('Pensar como quien ataca', 'Think like an attacker', '像攻击者一样思考'), library: [free('Web Security Academy', 'https://portswigger.net/web-security'), free('OWASP Testing Guide', 'https://wstg.owasp.org/v4.2/'), paid("The Web Application Hacker's Handbook")] },
      { id: '7.7', title: tx('Medir y mejorar', 'Measure and improve', '度量与优化'), about: tx('Rendimiento con números, no con fe', 'Performance with numbers, not faith', '用数字而非信念谈性能'), library: [free('High Performance Browser Networking', 'https://hpbn.co'), free('web.dev', 'https://web.dev/learn/performance'), paid('Systems Performance')] },
    ],
  },
  {
    id: 8, scene: 'robots', title: tx('IA y agentes', 'AI and agents', 'AI 与智能体'), project: tx('Agente que resuelve una tarea real', 'An agent that solves a real task', '解决真实任务的智能体'),
    sections: [
      { id: '8.1', title: tx('Cómo aprende una máquina', 'How a machine learns', '机器如何学习'), about: tx('Datos, modelos y error', 'Data, models and error', '数据、模型与误差'), library: [free('Machine Learning Crash Course', 'https://developers.google.com/machine-learning/crash-course?hl=es', undefined, 'es'), free('Dive into Deep Learning', 'https://d2l.ai/'), paid('Hands-On Machine Learning')] },
      { id: '8.2', title: tx('Cómo funciona un modelo de lenguaje', 'How a language model works', '语言模型的原理'), about: tx('Tokens, atención y probabilidades', 'Tokens, attention and probabilities', '词元、注意力与概率'), library: [free('Hugging Face LLM Course', 'https://huggingface.co/learn/llm-course/es/chapter1/1', ch('1'), 'es'), paid('Build a Large Language Model (From Scratch)')] },
      { id: '8.3', title: tx('Usar modelos desde tu código', 'Models from your code', '在代码中使用模型'), about: tx('Instrucciones, formatos y asistentes', 'Prompts, formats and assistants', '提示词、格式与助手'), library: [free('Prompt Engineering Guide', 'https://www.promptingguide.ai/es', undefined, 'es'), free('Generative AI for Beginners', 'https://github.com/microsoft/generative-ai-for-beginners'), missing('7'), paid('AI Engineering')] },
      { id: '8.4', title: tx('Búsqueda con tus datos (RAG)', 'Search over your data (RAG)', '用自己的数据检索（RAG）'), about: tx('Respuestas con fuentes propias', 'Answers from your own sources', '基于自有资料回答'), library: [free('Claude Cookbooks', 'https://github.com/anthropics/claude-cookbooks'), paid('AI Engineering')] },
      { id: '8.5', title: tx('Agentes y herramientas', 'Agents and tools', '智能体与工具'), about: tx('Modelos que actúan, no solo hablan', 'Models that act, not just talk', '不仅会说还会做的模型'), library: [free('Hugging Face Agents Course', 'https://huggingface.co/learn/agents-course/es/unit0/introduction', undefined, 'es'), free('Model Context Protocol', 'https://modelcontextprotocol.io/docs/getting-started/intro')] },
      { id: '8.6', title: tx('Arquitectura de agentes', 'Agent architecture', '智能体架构'), about: tx('Cadenas, orquestadores, memoria y equipos', 'Chains, orchestrators, memory and teams', '链路、编排、记忆与协作'), library: [free('Building effective agents', 'https://www.anthropic.com/engineering/building-effective-agents'), free('AI Agents for Beginners', 'https://github.com/microsoft/ai-agents-for-beginners')] },
      { id: '8.7', title: tx('Evaluar, asegurar y costear', 'Evaluate, secure and budget', '评估、安全与成本'), about: tx('Saber si de verdad funciona', 'Know whether it really works', '知道它是否真的有效'), library: [free('OWASP Top 10 for LLMs', 'https://genai.owasp.org/llm-top-10/'), paid('AI Engineering')] },
    ],
  },
  {
    id: 9, scene: 'summit', title: tx('Especialidad y grado', 'Specialty and graduation', '专精与毕业'), project: tx('Tu propio producto, con defensa', 'Your own product, with a defence', '你自己的产品与答辩'),
    sections: [
      { id: '9.1', title: tx('Ética y profesión', 'Ethics and profession', '伦理与职业'), about: tx('A quién afecta lo que construyes', 'Who is affected by what you build', '你的作品影响了谁'), library: [free('ACM Code of Ethics', 'https://www.acm.org/code-of-ethics'), paid('Ethics for the Information Age')] },
      { id: '9.2', title: tx('Especialidad a elegir', 'A specialty of your choice', '自选专业方向'), about: tx('Compiladores, datos, móvil, gráficos o embebidos', 'Compilers, data, mobile, graphics or embedded', '编译器、数据、移动、图形或嵌入式'), library: [free('Crafting Interpreters', 'https://www.craftinginterpreters.com/contents.html'), free('Embedded Labs', 'https://anidroid1184.github.io/embedded_labs/', undefined, 'es')] },
      { id: '9.3', title: tx('Código abierto', 'Open source', '开源'), about: tx('Tu primer aporte al mundo', 'Your first contribution to the world', '你对世界的第一次贡献'), library: [free('Open Source Guides', 'https://opensource.guide/es/how-to-contribute/', undefined, 'es'), free('Producing Open Source Software', 'https://producingoss.com'), paid('Working in Public')] },
      { id: '9.4', title: tx('Proyecto final', 'Final project', '毕业项目'), about: tx('De la idea a personas usándolo', 'From idea to people using it', '从想法到有人使用'), library: [free('Build your own X', 'https://github.com/codecrafters-io/build-your-own-x'), free('Project Based Learning', 'https://github.com/practical-tutorials/project-based-learning'), paid('The Mom Test')] },
    ],
  },
]
export const SECTION_COUNT = LEVELS.reduce((n, level) => n + level.sections.length, 0)
export const findSection = (id: string) => LEVELS.flatMap((level) => level.sections.map((section) => ({ level, section }))).find((x) => x.section.id === id)
