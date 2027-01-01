import type { Text } from './types.ts'

// Each row: section | name in es, en, zh | meaning in es, en, zh
const TERMS = `
1.1|variable|variable|变量|Nombre que guarda un valor y puede cambiar.|A name that holds a value and can change.|保存值并可改变的名字。
1.1|tipo|type|类型|La clase de un valor: entero, texto, lógico. Decide qué se puede hacer con él.|The class of a value: whole number, text, true or false. It decides what can be done with it.|值的种类：整数、文本、布尔，决定能进行的操作。
1.2|condición|condition|条件|Pregunta que solo puede dar verdadero o falso.|A question that can only give true or false.|只能得到真或假的判断。
1.3|ciclo|loop|循环|Instrucciones que se repiten mientras algo se cumpla o por cada elemento.|Instructions that repeat while something is true or for each item.|在条件成立时或对每个元素重复执行的指令。
1.4|función|function|函数|Tarea con nombre que recibe datos y devuelve un resultado.|A named task that takes data and gives back a result.|有名字的任务，接收数据并返回结果。
1.4|parámetro|parameter|参数|Dato que una función espera recibir.|Data that a function expects to receive.|函数期望接收的数据。
1.5|diccionario|dictionary|字典|Valores que se buscan por una clave, no por su posición.|Values found by a key, not by their position.|通过键而不是位置查找的值。
1.6|excepción|exception|异常|Aviso de que algo salió mal. Si nadie lo atiende, el programa se detiene.|A notice that something went wrong. If nobody handles it, the program stops.|出错的通知，若无人处理，程序就会停止。
1.6|UTF-8|UTF-8|UTF-8|Forma común de guardar cualquier carácter como bytes.|The common way to store any character as bytes.|把任意字符存为字节的通用方式。
2.1|terminal|terminal|终端|Ventana donde se dan órdenes escritas al computador.|A window where you give the computer written orders.|用文字向计算机下达命令的窗口。
2.2|commit|commit|提交|Foto guardada del proyecto, con autor, mensaje y padre.|A saved picture of the project, with author, message and parent.|项目的已保存快照，包含作者、说明和父提交。
2.2|rama|branch|分支|Línea de trabajo separada que después se puede unir.|A separate line of work that can be merged later.|独立的工作线，之后可以合并。
2.2|pull request|pull request|拉取请求|Propuesta de cambio que otra persona revisa antes de unirla.|A proposed change that someone else reviews before it is merged.|合并前由他人评审的改动提议。
2.3|depurar|debugging|调试|Buscar la causa de un error con método.|Looking for the cause of a bug with a method.|有条理地查找错误原因。
2.4|prueba unitaria|unit test|单元测试|Comprueba una pieza pequeña, sin red ni base de datos.|Checks one small piece, with no network or database.|检查一小块代码，不涉及网络或数据库。
2.5|linter|linter|代码检查工具|Programa que señala errores y descuidos sin ejecutar el código.|A program that points out mistakes without running the code.|无需运行就能指出错误的工具。
3.1|encapsular|encapsulation|封装|Esconder los detalles y ofrecer solo acciones seguras.|Hiding the details and offering only safe actions.|隐藏细节，只提供安全的操作。
3.1|interfaz|interface|接口|Lista de lo que algo sabe hacer, sin decir cómo.|A list of what something can do, without saying how.|说明能做什么，而不说明如何做。
3.2|función pura|pure function|纯函数|Da siempre lo mismo con los mismos datos y no cambia nada afuera.|Always gives the same for the same data and changes nothing outside.|相同输入总得相同输出，且不改变外部。
3.3|invariante|invariant|不变量|Algo que debe ser cierto siempre, antes y después de cada operación.|Something that must always be true, before and after each operation.|在每次操作前后都必须成立的条件。
3.4|pila|stack|栈|Lo último que entra es lo primero que sale.|The last one in is the first one out.|后进先出。
3.4|cola|queue|队列|Lo primero que entra es lo primero que sale.|The first one in is the first one out.|先进先出。
3.4|tabla hash|hash table|哈希表|Encuentra un valor casi al instante calculando su lugar a partir de la clave.|Finds a value almost instantly by working out its place from the key.|由键计算位置，几乎瞬间找到值。
3.5|complejidad|complexity|复杂度|Cómo crece el trabajo cuando crecen los datos. Se escribe con O.|How the work grows when the data grows. Written with O.|数据增长时工作量如何增长，用大 O 表示。
3.5|recursión|recursion|递归|Función que se llama a sí misma con un caso más pequeño.|A function that calls itself with a smaller case.|函数以更小的情况调用自身。
3.6|grafo|graph|图|Puntos unidos por conexiones: calles, amigos, dependencias.|Points joined by connections: streets, friends, dependencies.|由连接相连的点：街道、朋友、依赖。
4.1|HTML semántico|semantic HTML|语义化 HTML|Usar la etiqueta que dice qué es cada cosa, no solo cómo se ve.|Using the tag that says what each thing is, not just how it looks.|使用表达含义的标签，而不只是外观。
4.1|accesibilidad|accessibility|无障碍|Que cualquier persona pueda usarlo, también con teclado o lector de pantalla.|That anyone can use it, also with a keyboard or a screen reader.|任何人都能使用，包括用键盘或读屏软件的人。
4.2|DOM|DOM|DOM|El árbol de elementos de la página que JavaScript puede cambiar.|The tree of elements of the page that JavaScript can change.|JavaScript 可以修改的页面元素树。
4.2|asíncrono|asynchronous|异步|Que empieza ahora y termina después, sin detener lo demás.|It starts now and ends later, without stopping the rest.|现在开始、稍后完成，不阻塞其他操作。
4.3|API|API|API|Lo que un programa ofrece para que otros lo usen.|What a program offers for others to use.|程序提供给其他程序使用的接口。
4.3|endpoint|endpoint|端点|Dirección de una API que hace una cosa concreta.|An address of an API that does one specific thing.|API 中执行某项具体功能的地址。
4.3|JSON|JSON|JSON|Formato de texto para intercambiar datos entre programas.|A text format to exchange data between programs.|程序之间交换数据的文本格式。
4.4|clave primaria|primary key|主键|Columna que identifica cada fila sin repetirse.|A column that identifies each row and never repeats.|唯一标识每一行的列。
4.4|índice|index|索引|Estructura que evita recorrer toda la tabla al buscar.|A structure that avoids going through the whole table when searching.|查找时避免扫描整张表的结构。
4.4|transacción|transaction|事务|Varios cambios que pasan todos o no pasa ninguno.|Several changes that all happen or none does.|多个改动要么全部发生，要么都不发生。
4.5|hash con sal|salted hash|加盐哈希|Huella de una contraseña mezclada con un valor al azar. No se puede deshacer.|A fingerprint of a password mixed with a random value. It cannot be undone.|密码与随机值混合后的指纹，不可逆。
4.5|token|token|令牌|Comprobante que demuestra quién eres en cada petición.|Proof of who you are, sent on each request.|每次请求中证明身份的凭证。
4.6|componente|component|组件|Pieza de interfaz con su propio aspecto y comportamiento.|A piece of interface with its own look and behaviour.|具有自己外观和行为的界面单元。
4.6|estado|state|状态|Los datos que deciden cómo se ve la pantalla ahora.|The data that decides how the screen looks right now.|决定当前界面样子的数据。
4.7|middleware|middleware|中间件|Código que se ejecuta entre la petición y la respuesta.|Code that runs between the request and the response.|在请求与响应之间运行的代码。
4.7|ORM|ORM|ORM|Biblioteca que convierte filas de la base de datos en objetos.|A library that turns database rows into objects.|把数据库行转换为对象的库。
5.1|compuerta lógica|logic gate|逻辑门|Circuito que combina señales de 0 y 1.|A circuit that combines signals of 0 and 1.|组合 0 和 1 信号的电路。
5.1|registro|register|寄存器|Memoria diminuta y rapidísima dentro del procesador.|Tiny and very fast memory inside the processor.|处理器内部极小且极快的存储。
5.2|puntero|pointer|指针|Valor que guarda la dirección de otro dato.|A value that holds the address of other data.|保存另一数据地址的值。
5.2|montón|heap|堆|Memoria que se pide y se devuelve cuando haga falta.|Memory that is asked for and given back when needed.|按需申请和释放的内存。
5.3|proceso|process|进程|Programa en ejecución, con su propia memoria.|A running program, with its own memory.|正在运行的程序，拥有自己的内存。
5.3|hilo|thread|线程|Línea de ejecución dentro de un proceso. Comparte su memoria.|A line of execution inside a process. It shares its memory.|进程内的执行线路，共享其内存。
5.3|llamada al sistema|system call|系统调用|Petición de un programa al sistema operativo.|A request from a program to the operating system.|程序向操作系统发出的请求。
5.4|DNS|DNS|DNS|Traduce nombres como ejemplo.com a direcciones IP.|Turns names such as example.com into IP addresses.|把 example.com 之类的名字转换为 IP 地址。
5.4|TCP|TCP|TCP|Entrega los datos completos y en orden, aunque la red pierda paquetes.|Delivers data complete and in order, even if the network loses packets.|即使网络丢包，也能完整有序地传送数据。
5.4|TLS|TLS|TLS|Cifra la conexión y comprueba con quién hablas. Es la S de HTTPS.|Encrypts the connection and checks who you are talking to. It is the S in HTTPS.|加密连接并验证对方身份，即 HTTPS 中的 S。
5.5|condición de carrera|race condition|竞态条件|Error que depende de cuál hilo llega primero.|A bug that depends on which thread arrives first.|取决于哪个线程先到的错误。
5.5|interbloqueo|deadlock|死锁|Dos hilos se esperan entre sí y ninguno avanza.|Two threads wait for each other and neither moves.|两个线程互相等待，谁也无法前进。
6.1|requisito|requirement|需求|Algo que el sistema debe cumplir y que se puede comprobar.|Something the system must meet and that can be checked.|系统必须满足且可以验证的要求。
6.1|historia de usuario|user story|用户故事|Quién quiere qué y para qué, en una frase.|Who wants what and why, in one sentence.|一句话说明谁想要什么、为什么。
6.2|dominio|domain|领域|El mundo del problema y sus palabras: pedidos, citas, facturas.|The world of the problem and its words: orders, appointments, invoices.|问题所在的世界及其词汇：订单、预约、发票。
6.3|acoplamiento|coupling|耦合|Cuánto obliga una pieza a cambiar a otra.|How much one piece forces another to change.|一个部分的改动在多大程度上牵连另一部分。
6.3|cohesión|cohesion|内聚|Qué tan relacionado está lo que vive junto.|How related the things that live together are.|放在一起的内容彼此相关的程度。
6.3|inyección de dependencias|dependency injection|依赖注入|Recibir de afuera lo que se necesita, en vez de crearlo adentro.|Receiving what you need from outside, instead of creating it inside.|从外部接收所需的东西，而不是内部创建。
6.4|cobertura|coverage|覆盖率|Qué parte del código se ejecutó en las pruebas.|Which part of the code was run by the tests.|测试执行到的代码比例。
6.4|doble de prueba|test double|测试替身|Pieza falsa que reemplaza a la real durante una prueba.|A fake piece that replaces the real one during a test.|测试中代替真实组件的假组件。
6.5|refactorizar|refactoring|重构|Mejorar la forma del código sin cambiar lo que hace.|Improving the shape of the code without changing what it does.|改善代码结构而不改变行为。
6.5|deuda técnica|technical debt|技术债|Atajos de hoy que se pagan con trabajo lento mañana.|Shortcuts of today that are paid with slow work tomorrow.|今天走的捷径，明天用低效率偿还。
7.1|ADR|ADR|ADR|Nota corta que guarda una decisión de arquitectura y su razón.|A short note that keeps an architecture decision and its reason.|记录架构决定及其理由的简短笔记。
7.2|monolito|monolith|单体|Un solo programa que se publica completo.|A single program that is released whole.|作为整体发布的单一程序。
7.2|microservicio|microservice|微服务|Programa pequeño que se publica solo y tiene sus propios datos.|A small program that is released on its own and has its own data.|可独立发布并拥有自己数据的小程序。
7.3|idempotente|idempotent|幂等|Que se puede repetir y el resultado es el mismo.|It can be repeated and the result is the same.|重复执行结果不变。
7.3|réplica|replica|副本|Copia de los datos en otra máquina.|A copy of the data on another machine.|数据在另一台机器上的拷贝。
7.3|consistencia eventual|eventual consistency|最终一致性|Las copias pueden diferir un momento y después coinciden.|The copies may differ for a moment and then agree.|副本可能短暂不一致，之后会趋于一致。
7.4|contenedor|container|容器|Programa empacado con todo lo que necesita para correr igual en cualquier parte.|A program packed with everything it needs to run the same anywhere.|打包了所需一切、可在任何地方同样运行的程序。
7.4|integración continua|continuous integration|持续集成|Unir y probar los cambios varias veces al día, sin hacerlo a mano.|Merging and testing changes several times a day, without doing it by hand.|每天多次自动合并并测试改动。
7.5|SLO|SLO|SLO|Meta medible del servicio, como “99,9 % de respuestas correctas al mes”.|A measurable goal of the service, such as “99.9% right answers a month”.|可衡量的服务目标，例如“每月 99.9% 正确响应”。
7.5|traza|trace|追踪|El recorrido de una petición por todos los servicios.|The journey of one request through every service.|一次请求经过所有服务的路径。
7.6|inyección SQL|SQL injection|SQL 注入|Ataque que mete órdenes en una consulta a través de un dato.|An attack that slips orders into a query through a piece of data.|通过数据把命令混入查询的攻击。
7.6|mínimo privilegio|least privilege|最小权限|Dar solo el permiso que se necesita, por el tiempo que se necesita.|Giving only the permission that is needed, for as long as it is needed.|只在需要时授予所需的权限。
7.7|latencia|latency|延迟|Tiempo entre pedir algo y recibirlo.|The time between asking for something and getting it.|从请求到收到之间的时间。
7.7|caché|cache|缓存|Copia cercana de algo que cuesta traer.|A nearby copy of something that is costly to fetch.|对获取代价高的内容的就近拷贝。
8.1|sobreajuste|overfitting|过拟合|El modelo memorizó los ejemplos y falla con datos nuevos.|The model memorised the examples and fails with new data.|模型记住了样本，遇到新数据就出错。
8.2|token (de un modelo)|token (of a model)|词元|Trozo de texto que lee o escribe un modelo de lenguaje.|A piece of text that a language model reads or writes.|语言模型读写的文本片段。
8.2|ventana de contexto|context window|上下文窗口|Todo lo que el modelo puede ver a la vez.|Everything that the model can see at once.|模型一次能看到的全部内容。
8.2|alucinación|hallucination|幻觉|Respuesta inventada que suena cierta.|A made-up answer that sounds true.|听起来真实但其实是编造的回答。
8.3|prompt|prompt|提示词|Las instrucciones y los datos que recibe el modelo.|The instructions and data that the model receives.|模型接收的指令和数据。
8.4|embedding|embedding|嵌入向量|Lista de números que representa el significado de un texto.|A list of numbers that stands for the meaning of a text.|表示文本含义的一组数字。
8.4|RAG|RAG|RAG|Buscar primero en tus documentos y responder con lo encontrado.|Searching your documents first and answering with what was found.|先检索自己的文档，再用结果回答。
8.5|agente|agent|智能体|Modelo que usa herramientas en un ciclo hasta terminar una tarea.|A model that uses tools in a loop until a task is finished.|循环使用工具直到完成任务的模型。
8.5|MCP|MCP|MCP|Protocolo abierto para conectar modelos con herramientas y datos.|An open protocol to connect models with tools and data.|连接模型与工具和数据的开放协议。
8.7|inyección de prompt|prompt injection|提示词注入|Órdenes escondidas en un texto para que el modelo las siga.|Orders hidden in a text so that the model follows them.|藏在文本中诱导模型执行的指令。
9.1|licencia abierta|open licence|开源许可证|Permiso escrito para usar, cambiar y compartir el código.|Written permission to use, change and share the code.|允许使用、修改和分享代码的书面许可。
9.2|compilador|compiler|编译器|Traduce un programa a otro lenguaje, por ejemplo el de la máquina.|Translates a program into another language, such as that of the machine.|把程序翻译成另一种语言，例如机器语言。
9.3|issue|issue|议题|Registro de un error o una idea en un proyecto.|A record of a bug or an idea in a project.|项目中对错误或想法的记录。
9.4|MVP|MVP|MVP|La versión más pequeña que ya le sirve a alguien.|The smallest version that is already useful to someone.|已经对某人有用的最小版本。
`
export type Term = { section: string; name: Text; meaning: Text }
export const GLOSSARY: Term[] = TERMS.trim().split('\n').map((line) => {
  const [section, es, en, zh, mEs, mEn, mZh] = line.split('|')
  return { section, name: { es, en, zh }, meaning: { es: mEs, en: mEn, zh: mZh } }
})
