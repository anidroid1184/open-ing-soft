// The projects that are built outside the site and graded from GitHub. What is checked is in projects/checks.mjs.
import type { Text } from './types.ts'

type T = [string, string, string]
const x = ([es, en, zh]: T): Text => ({ es, en, zh })
export type Project = {
  id: string; level: number; hours: number; title: Text; about: Text
  /** What the program must do, one rule per paragraph. */
  rules: Text[]
  example?: { label: string; code: string }
  /** Files of the repository besides the ones that every project needs. */
  files: string[]
  requirements: { id: string; text: Text }[]
  /** A file of the course that the project starts from. */
  starter?: string
}
const project = (id: string, level: number, hours: number, title: T, about: T, rules: T[], requirements: Record<string, T>, more: Pick<Project, 'example' | 'starter'> & { files?: string[] } = {}): Project =>
  ({ id, level, hours, title: x(title), about: x(about), rules: rules.map(x), requirements: Object.entries(requirements).map(([key, t]) => ({ id: key, text: x(t) })), files: more.files ?? [], example: more.example, starter: more.starter })

const TESTS: T = ['Tus propias pruebas pasan con test.sh', 'Your own tests pass with test.sh', '你自己的测试通过 test.sh 运行成功']
const SERVER: T = ['run.sh arranca el servidor en el puerto de la variable de entorno PORT.', 'run.sh starts the server on the port in the environment variable PORT.', 'run.sh 在环境变量 PORT 指定的端口启动服务器。']

export const PROJECTS: Project[] = [
  project('expenses', 1, 4, ['Control de gastos', 'Expense tracker', '记账本'], ['Un programa de consola que recibe órdenes, suma gastos por categoría y no se cae cuando alguien escribe mal.', 'A console program that takes orders, adds up expenses by category and does not crash when someone types badly.', '一个控制台程序：接收命令、按类别累计支出，输入错误时也不会崩溃。'], [
    ['Lee una orden por línea de la entrada, hasta que se acabe, y escribe una respuesta por línea.', 'Read one order per line of the input, until it ends, and write one answer per line.', '从输入逐行读取命令直到结束，每条命令输出一行。'],
    ['`add categoría monto` guarda un gasto y responde `ok`. El monto es un entero mayor que 0.', '`add category amount` stores an expense and answers `ok`. The amount is a whole number above 0.', '`add 类别 金额`：保存支出并回答 `ok`。金额是大于 0 的整数。'],
    ['`total` responde la suma de todo. `total categoría` responde la de esa categoría, o 0.', '`total` answers the sum of everything. `total category` answers that of the category, or 0.', '`total` 回答总和；`total 类别` 回答该类别之和，没有则为 0。'],
    ['`top` responde la categoría con más gasto, o `none` si no hay. En un empate gana la primera en orden alfabético.', '`top` answers the category with the highest expense, or `none`. In a tie the first in alphabetical order wins.', '`top` 回答支出最多的类别，没有则为 `none`。相同时取字母顺序靠前的。'],
    ['Cualquier otra cosa responde `error`, y el programa sigue.', 'Anything else answers `error`, and the program goes on.', '其他任何输入都回答 `error`，程序继续运行。']],
  { add: ['Guarda gastos y los suma', 'Stores expenses and adds them up', '保存并累计支出'], category: ['Suma por categoría', 'Adds up by category', '按类别累计'], top: ['Encuentra la categoría mayor, también en empates', 'Finds the highest category, in ties too', '找出最高类别，包括相同情况'], errors: ['Responde error sin detenerse', 'Answers error without stopping', '回答 `error` 且不中断'], readme: ['README con cómo instalar y usar', 'README with how to install and use', 'README 说明安装和使用'] },
  { example: { label: 'Terminal', code: '$ bash run.sh\nadd food 12000\nok\nadd bus 3000\nok\nadd food abc\nerror\ntotal\n15000\ntop\nfood' } }),

  project('wordtool', 2, 6, ['Herramienta de texto', 'Text tool', '文本工具'], ['Una herramienta de terminal con argumentos, códigos de salida, pruebas e historia en Git, como las que usas a diario.', 'A terminal tool with arguments, exit codes, tests and a Git history, like the ones you use every day.', '一个命令行工具，具备参数、退出码、测试和 Git 历史，就像你每天用的那些。'], [
    ['Recibe la orden como argumento y el texto por la entrada. Una palabra es una secuencia de letras o números; mayúsculas y minúsculas son iguales.', 'It gets the order as an argument and the text from the input. A word is a run of letters or digits; capitals do not matter.', '命令作为参数，文本来自输入。单词是连续的字母或数字，不区分大小写。'],
    ['`count` muestra cuántas líneas y cuántas palabras hay.', '`count` shows how many lines and how many words there are.', '`count` 显示行数和单词数。'],
    ['`top n` muestra las n palabras más repetidas y cuántas veces. Los empates van en orden alfabético.', '`top n` shows the n most repeated words and how many times. Ties go in alphabetical order.', '`top n` 显示出现最多的 n 个单词及次数，相同时按字母顺序。'],
    ['`find palabra` muestra las líneas que tienen esa palabra completa, con su número.', '`find word` shows the lines that hold that whole word, with their number.', '`find 单词` 显示包含该完整单词的行及行号。'],
    ['Si la orden está mal, termina con un código distinto de 0.', 'If the order is wrong, it ends with a code other than 0.', '命令有误时以非 0 退出码结束。']],
  { count: ['Cuenta líneas y palabras', 'Counts lines and words', '统计行数和单词数'], top: ['Muestra las más repetidas', 'Shows the most repeated', '显示出现最多的单词'], find: ['Encuentra palabras completas', 'Finds whole words', '查找完整单词'], exit: ['Usa bien los códigos de salida', 'Uses exit codes properly', '正确使用退出码'], tests: TESTS, readme: ['README con instalación, uso y pruebas', 'README with installation, usage and tests', 'README 包含安装、使用和测试'], history: ['5 commits o más', '5 commits or more', '至少 5 次提交'] },
  { example: { label: 'Terminal', code: '$ printf "one fish\\ntwo fish\\n" | bash run.sh count\n2 4\n$ printf "one fish\\ntwo fish\\n" | bash run.sh top 1\nfish 2\n$ printf "one fish\\ntwo fish\\n" | bash run.sh find two\n2: two fish' }, files: ['test.sh'] }),

  project('search', 3, 10, ['Buscador con índice', 'Search engine with an index', '带索引的搜索引擎'], ['Un buscador que responde miles de consultas sobre 20.000 documentos en segundos. Sin un índice no alcanza.', 'A search engine that answers thousands of queries over 20,000 documents in seconds. Without an index it does not make it.', '在几秒内对 20,000 篇文档回答数千次查询的搜索引擎。没有索引就做不到。'], [
    ['`doc número texto` agrega un documento y no responde nada.', '`doc number text` adds a document and answers nothing.', '`doc 编号 文本`：添加文档，不输出。'],
    ['`search palabras` responde los números de los documentos que tienen todas las palabras, o `none`.', '`search words` answers the numbers of the documents that have every word, or `none`.', '`search 单词`：输出包含全部单词的文档编号，没有则输出 `none`。'],
    ['Primero van los documentos donde las palabras aparecen más veces en total. En un empate, el número menor.', 'First go the documents where the words appear more times in total. In a tie, the lower number.', '单词出现总次数多的文档在前，相同时编号小的在前。'],
    ['Compara palabras completas, sin mayúsculas ni signos.', 'Compare whole words, ignoring capitals and punctuation.', '比较完整单词，忽略大小写和标点。'],
    ['En el README explica tu índice y cuánto cuesta cada operación.', 'In the README explain your index and the cost of each operation.', '在 README 中说明你的索引以及每个操作的复杂度。']],
  { basic: ['Encuentra documentos', 'Finds documents', '能找到文档'], words: ['Compara palabras completas', 'Compares whole words', '比较完整单词'], every: ['Exige todas las palabras', 'Requires every word', '要求包含全部单词'], rank: ['Ordena por relevancia', 'Sorts by relevance', '按相关度排序'], fast: ['20.000 documentos y 4.000 búsquedas en menos de 10 segundos', '20,000 documents and 4,000 searches in under 10 seconds', '20,000 篇文档、4,000 次搜索，10 秒内完成'], tests: TESTS, design: ['README con el índice y su complejidad', 'README with the index and its complexity', 'README 说明索引及其复杂度'] },
  { example: { label: 'Terminal', code: '$ bash run.sh\ndoc 1 tea\ndoc 2 tea tea milk\nsearch TEA\n2 1\nsearch tea milk\n2\nsearch coffee\nnone' }, files: ['test.sh'] }),

  project('webapp', 4, 16, ['Aplicación web de tareas', 'Task web app', '任务 Web 应用'], ['Página, API y datos que sobreviven a un reinicio. Con el framework que prefieras, y publicada.', 'A page, an API and data that survives a restart. With the framework you prefer, and published.', '页面、API，以及重启后仍在的数据。框架任选，并且要上线。'], [
    SERVER,
    ['`GET /` entrega la página: con idioma, título, viewport y un h1. Desde ella se usa la API.', '`GET /` serves the page: with a language, a title, a viewport and an h1. The API is used from it.', '`GET /` 返回页面：含语言、标题、viewport 和 h1，并在页面中使用 API。'],
    ['`POST /api/tasks` con `{"title": "…"}` crea una tarea y responde 201 con id, title y done en false. `GET /api/tasks` las lista.', '`POST /api/tasks` with `{"title": "…"}` creates a task and answers 201 with id, title and done as false. `GET /api/tasks` lists them.', '`POST /api/tasks` 携带 `{"title": "…"}` 创建任务，返回 201 及 id、title、done（false）。`GET /api/tasks` 列出任务。'],
    ['`PATCH /api/tasks/id` con `{"done": true}` la cambia y la responde. `DELETE /api/tasks/id` la borra y responde 204.', '`PATCH /api/tasks/id` with `{"done": true}` changes it and answers it. `DELETE /api/tasks/id` deletes it and answers 204.', '`PATCH /api/tasks/id` 携带 `{"done": true}` 修改并返回任务。`DELETE /api/tasks/id` 删除并返回 204。'],
    ['Sin título, con un título vacío o con JSON roto responde 400. Si la tarea no existe, 404.', 'With no title, an empty title or broken JSON it answers 400. If the task does not exist, 404.', '没有标题、标题为空或 JSON 损坏时返回 400；任务不存在时返回 404。'],
    ['En el README pon el enlace a la app publicada.', 'Put the link to the published app in the README.', '在 README 中放上已上线应用的链接。']],
  { page: ['Entrega una página accesible', 'Serves an accessible page', '返回无障碍的页面'], create: ['Crea y lista tareas', 'Creates and lists tasks', '创建并列出任务'], change: ['Completa y borra tareas', 'Completes and deletes tasks', '完成并删除任务'], errors: ['Responde bien a los errores', 'Answers errors properly', '正确处理错误'], persist: ['Los datos siguen después de reiniciar', 'The data is still there after a restart', '重启后数据仍在'], tests: TESTS, readme: ['README completo, con el enlace', 'Complete README, with the link', '完整的 README，包含链接'] },
  { example: { label: 'Terminal', code: '$ curl -X POST localhost:8080/api/tasks -H "content-type: application/json" -d \'{"title":"Milk"}\'\n{"id":1,"title":"Milk","done":false}' }, files: ['test.sh'] }),

  project('httpserver', 5, 14, ['Servidor HTTP desde cero', 'HTTP server from scratch', '从零写 HTTP 服务器'], ['Abre un socket, lee los bytes y responde. Sin framework ni biblioteca HTTP: el protocolo lo escribes tú.', 'Open a socket, read the bytes and answer. No framework and no HTTP library: you write the protocol.', '打开套接字、读取字节并响应。不用框架也不用 HTTP 库：协议由你来写。'], [
    SERVER,
    ['Entrega los archivos de la carpeta public. La dirección / entrega `public/index.html`.', 'Serve the files of the folder public. The address / serves `public/index.html`.', '提供 public 文件夹中的文件。/ 对应 `public/index.html`。'],
    ['Envía `Content-Type` según la extensión (por lo menos .html y .txt) y `Content-Length` en bytes.', 'Send `Content-Type` by extension (at least .html and .txt) and `Content-Length` in bytes.', '按扩展名发送 `Content-Type`（至少 .html 和 .txt），并以字节数发送 `Content-Length`。'],
    ['404 si no existe, 405 si el método no es GET ni HEAD, 400 si la petición no se entiende. HEAD responde sin cuerpo.', '404 if it does not exist, 405 if the method is neither GET nor HEAD, 400 if the request makes no sense. HEAD answers with no body.', '不存在返回 404；方法不是 GET 或 HEAD 返回 405；请求无法理解返回 400。HEAD 不返回正文。'],
    ['Nada fuera de public se puede leer. Una conexión lenta no detiene a las demás.', 'Nothing outside public can be read. A slow connection does not stop the others.', 'public 之外的内容不可读取。慢连接不能阻塞其他连接。'],
    ['En el README explica cómo atiendes varias conexiones y qué límites tiene.', 'In the README explain how you serve several connections and what its limits are.', '在 README 中说明如何处理并发连接以及有哪些限制。']],
  { file: ['Entrega un archivo con su tipo', 'Serves a file with its type', '返回文件及其类型'], home: ['Entrega la página de inicio', 'Serves the home page', '返回首页'], errors: ['Responde 404, 405 y 400', 'Answers 404, 405 and 400', '返回 404、405 和 400'], head: ['Entiende HEAD', 'Understands HEAD', '支持 HEAD'], safe: ['No deja salir de public', 'Does not let anyone out of public', '不允许访问 public 之外'], many: ['50 peticiones a la vez, con una conexión lenta', '50 requests at once, with one slow connection', '同时 50 个请求，并有一个慢连接'], design: ['README con concurrencia y límites', 'README with concurrency and limits', 'README 说明并发与限制'] },
  { files: ['public/index.html'] }),

  project('legacy', 6, 12, ['Rescatar un sistema heredado', 'Rescue a legacy system', '拯救遗留系统'], ['Un programa de precios que nadie entiende cobra todo desde 2009. Reescríbelo sin cambiar ni un resultado y agrega lo que piden.', 'A price program that nobody understands has charged everything since 2009. Rewrite it without changing a single result, and add what they ask for.', '一个没人看得懂的计价程序，自 2009 年起负责所有收费。重写它，不改变任何结果，并加入新需求。'], [
    ['Descarga el programa original. Escribe primero pruebas que describan lo que hace, también lo raro.', 'Download the original program. First write tests that describe what it does, the odd parts too.', '下载原程序。先写测试描述它的行为，包括奇怪的部分。'],
    ['Cada línea es cantidad, valor y tipo de cliente: N, V o M. Tu versión debe dar exactamente lo mismo que la original, en el lenguaje que elijas.', 'Each line is quantity, value and customer type: N, V or M. Your version must give exactly the same as the original, in the language you choose.', '每行是数量、单价和客户类型：N、V 或 M。你的版本必须与原程序输出完全一致，语言任选。'],
    ['Tipo nuevo: E, estudiante, con 15 % de descuento sin importar la cantidad. Se redondea igual que los demás y también le aplica la rebaja de los precios altos.', 'New type: E, student, with a 15% discount whatever the quantity. It rounds like the others, and the reduction on high prices applies too.', '新类型 E（学生）：无论数量均优惠 15%。取整方式与其他相同，高价减免同样适用。'],
    ['En `docs/decision.md` cuenta qué cambiaste y por qué: contexto, decisión y consecuencias.', 'In `docs/decision.md` tell what you changed and why: context, decision and consequences.', '在 `docs/decision.md` 中说明改了什么以及原因：背景、决策和影响。']],
  { keep: ['Da los mismos precios que el original', 'Gives the same prices as the original', '价格与原程序一致'], strange: ['Conserva también los casos raros', 'Keeps the odd cases too', '保留特殊情况'], student: ['Agrega el cliente estudiante', 'Adds the student customer', '新增学生客户'], many: ['400 ventas mezcladas, sin diferencias', '400 mixed sales, with no difference', '400 笔混合销售，无差异'], tests: TESTS, decision: ['Registro de la decisión', 'Decision record', '决策记录'], history: ['8 commits o más, en pasos pequeños', '8 commits or more, in small steps', '至少 8 次小步提交'] },
  { example: { label: 'Terminal', code: '$ printf "11 100 N\\n1 100 M\\n" | bash run.sh\n1045\n500\nTOTAL 1545' }, files: ['test.sh', 'docs/decision.md'], starter: 'projects/legacy-prices.py' }),

  project('production', 7, 16, ['Un servicio que soporta una falla', 'A service that survives a failure', '扛得住故障的服务'], ['Tu servicio depende de otro que se cae y se demora. Debe seguir respondiendo, decir la verdad y estar listo para producción.', 'Your service depends on another one that goes down and slows down. It must keep answering, tell the truth and be ready for production.', '你的服务依赖另一个会宕机、会变慢的服务。它必须持续响应、如实告知，并可投入生产。'], [
    SERVER,
    ['`GET /rate` consulta `UPSTREAM_URL`, que responde `{"rate": 4100}`, y responde `{"rate": 4100, "stale": false}`. Si guardas el dato en caché, que sea por 1 segundo como máximo.', '`GET /rate` asks `UPSTREAM_URL`, which answers `{"rate": 4100}`, and answers `{"rate": 4100, "stale": false}`. If you cache the data, do so for 1 second at most.', '`GET /rate` 请求 `UPSTREAM_URL`（返回 `{"rate": 4100}`），并返回 `{"rate": 4100, "stale": false}`。如使用缓存，最多 1 秒。'],
    ['Si el otro falla, responde el último dato bueno con stale en true. Si nunca hubo uno, 503.', 'If the other one fails, answer the last good value with stale as true. If there never was one, 503.', '对方失败时，返回最近一次有效数据且 stale 为 true；从未有过则返回 503。'],
    ['Si el otro no responde, tú respondes antes de 2,5 segundos. `GET /health` responde `{"status": "ok"}` sin esperar a nadie.', 'If the other one does not answer, you answer within 2.5 seconds. `GET /health` answers `{"status": "ok"}` without waiting for anyone.', '对方无响应时，你要在 2.5 秒内响应。`GET /health` 立即返回 `{"status": "ok"}`，不等待任何服务。'],
    ['Dockerfile con una versión fija y un usuario que no sea root. En `docs/runbook.md`: síntomas, diagnóstico, recuperación y lo aprendido.', 'Dockerfile with a fixed version and a user other than root. In `docs/runbook.md`: symptoms, diagnosis, recovery and lessons.', 'Dockerfile 使用固定版本和非 root 用户。`docs/runbook.md` 包含：症状、诊断、恢复、教训。']],
  { health: ['Informa que está vivo', 'Reports that it is alive', '报告存活状态'], rate: ['Entrega el dato del otro servicio', 'Gives the data of the other service', '返回对方服务的数据'], stale: ['Usa el último dato bueno durante la caída, y se recupera', 'Uses the last good value during the outage, and recovers', '故障期间使用最近有效数据，并能恢复'], never: ['Responde 503 si nunca tuvo el dato', 'Answers 503 if it never had the data', '从未有数据时返回 503'], slow: ['No se queda esperando', 'Does not hang', '不会一直等待'], container: ['Dockerfile seguro', 'Safe Dockerfile', '安全的 Dockerfile'], tests: TESTS, runbook: ['Guía para el incidente', 'Guide for the incident', '故障处理手册'] },
  { example: { label: 'Terminal', code: '$ curl localhost:8080/rate\n{"rate":4100,"stale":false}\n# …the other service goes down…\n$ curl localhost:8080/rate\n{"rate":4100,"stale":true}' }, files: ['test.sh', 'Dockerfile', 'docs/runbook.md'] }),

  project('agent', 8, 14, ['Un agente con herramientas y límites', 'An agent with tools and limits', '有工具、有边界的智能体'], ['El ciclo completo de un agente, sin bibliotecas de agentes. Se evalúa con un modelo de mentira, así que no necesitas pagar ni usar una clave.', 'The whole loop of an agent, without agent libraries. It is graded with a pretend model, so you need no key and pay nothing.', '完整的智能体循环，不用智能体框架。评测使用模拟模型，无需付费也无需密钥。'], [
    ['Lee la tarea de la entrada. Envía por POST a `MODEL_URL` un JSON con messages, una lista de `{"role", "content"}`. El primero lleva la tarea.', 'Read the task from the input. POST to `MODEL_URL` a JSON with messages, a list of `{"role", "content"}`. The first one holds the task.', '从输入读取任务。向 `MODEL_URL` 发送 POST，JSON 含 messages，即 `{"role", "content"}` 列表，第一条是任务。'],
    ['El modelo responde `{"answer": "…"}`, y entonces lo muestras y terminas, o `{"tool": "add", "args": {"a": 2, "b": 3}}`, y entonces ejecutas la herramienta, agregas el resultado al final de messages y vuelves a preguntar.', 'The model answers `{"answer": "…"}`, and then you show it and end, or `{"tool": "add", "args": {"a": 2, "b": 3}}`, and then you run the tool, add the result at the end of messages and ask again.', '模型返回 `{"answer": "…"}` 时，显示并结束；返回 `{"tool": "add", "args": {"a": 2, "b": 3}}` 时，执行工具、把结果加到 messages 末尾并再次询问。'],
    ['Herramientas: `add(a, b)`, `multiply(a, b)` y `search_notes(text)`, que entrega las líneas de un archivo que contienen el texto, sin importar mayúsculas. El archivo está en la variable NOTES.', 'Tools: `add(a, b)`, `multiply(a, b)` and `search_notes(text)`, which gives the lines of a file that contain the text, ignoring capitals. The file is in the variable NOTES.', '工具：`add(a, b)`、`multiply(a, b)` 和 `search_notes(text)`，后者返回文件中包含该文本的行，不区分大小写。文件路径在变量 NOTES 中。'],
    ['Si pide una herramienta que no existe, el modelo recibe un mensaje con la palabra error y el ciclo sigue.', 'If it asks for a tool that does not exist, the model gets a message with the word error and the loop goes on.', '请求不存在的工具时，模型收到包含 error 的消息，循环继续。'],
    ['Máximo 8 llamadas al modelo. Si no termina, muestra `limit`. En `evals/cases.json` pon 10 casos propios, cada uno con task y expected.', 'At most 8 calls to the model. If it does not end, show `limit`. Put 10 cases of your own in `evals/cases.json`, each with task and expected.', '最多调用模型 8 次，仍未结束则显示 `limit`。在 `evals/cases.json` 中放 10 个自己的案例，各含 task 和 expected。']],
  { answer: ['Muestra la respuesta final', 'Shows the final answer', '显示最终答案'], tools: ['Encadena herramientas y conserva la tarea', 'Chains tools and keeps the task', '串联工具并保留任务'], notes: ['Busca en las notas', 'Searches the notes', '搜索笔记'], unknown: ['Rechaza una herramienta desconocida', 'Rejects an unknown tool', '拒绝未知工具'], limit: ['Se detiene a tiempo', 'Stops in time', '及时停止'], tests: TESTS, evals: ['10 casos de evaluación propios', '10 evaluation cases of your own', '10 个自己的评估案例'] },
  { example: { label: 'JSON', code: '{"messages": [\n  {"role": "user", "content": "How much is 2 + 3?"},\n  {"role": "assistant", "content": "{\\"tool\\": \\"add\\", \\"args\\": {\\"a\\": 2, \\"b\\": 3}}"},\n  {"role": "tool", "content": "5"}\n]}' }, files: ['test.sh', 'evals/cases.json'] }),

  project('final', 9, 60, ['Proyecto final: tu propio producto', 'Final project: your own product', '毕业项目：你自己的产品'], ['Un problema real que elijas tú. Aquí se revisa que sea un proyecto profesional; lo que vale como producto lo dicen quienes lo usan.', 'A real problem that you choose. What is checked here is that it is a professional project; whether it is worth it as a product is for its users to say.', '由你选择一个真实问题。这里检查它是否专业；产品价值由用户来评判。'], [
    ['Elige algo que necesiten por lo menos tres personas que conozcas, y muéstraselo cada semana.', 'Choose something that at least three people you know need, and show it to them every week.', '选择至少三位熟人需要的东西，并每周给他们看进展。'],
    ['`README.md`: por qué existe, cómo se instala, se usa y se prueba, y qué sigue a futuro.', '`README.md`: why it exists, how to install, use and test it, and what comes in the future.', '`README.md`：为何存在、如何安装、使用、测试，以及未来计划。'],
    ['`docs/architecture.md`: contexto, componentes, datos y decisiones.', '`docs/architecture.md`: context, components, data and decisions.', '`docs/architecture.md`：背景、组件、数据和决策。'],
    ['`docs/defence.md`: problema, alternativas que descartaste, métricas y límites.', '`docs/defence.md`: problem, alternatives you ruled out, metrics and limits.', '`docs/defence.md`：问题、被放弃的替代方案、指标和局限。'],
    ['Un flujo propio en GitHub Actions que ejecute tus pruebas, una licencia y una guía para quien quiera aportar.', 'A workflow of your own in GitHub Actions that runs your tests, a licence and a guide for contributors.', '自己的 GitHub Actions 流程来运行测试、许可证，以及贡献指南。']],
  { readme: ['README profesional', 'Professional README', '专业的 README'], architecture: ['Documento de arquitectura', 'Architecture document', '架构文档'], defence: ['Documento de defensa', 'Defence document', '答辩文档'], tests: TESTS, pipeline: ['Pruebas automáticas en cada cambio', 'Automatic tests on every change', '每次改动自动测试'], open: ['Licencia y guía para aportar', 'Licence and guide to contribute', '许可证和贡献指南'], secrets: ['Sin claves en el repositorio', 'No keys in the repository', '仓库中没有密钥'], history: ['25 commits o más', '25 commits or more', '至少 25 次提交'] },
  { files: ['test.sh', 'docs/architecture.md', 'docs/defence.md', 'LICENSE', 'CONTRIBUTING.md', '.github/workflows/tests.yml'] }),
]

export const COURSE = 'anidroid1184/open-ing-soft'
export const WORKFLOW = '.github/workflows/open-ing-soft.yml'
/** The only file of the evaluation that goes in the student's repository. */
export const workflowFor = (id: string) => `name: open-ing-soft
on: [push, workflow_dispatch]
permissions:
  contents: read
jobs:
  grade:
    uses: ${COURSE}/.github/workflows/grade.yml@main
    with:
      project: ${id}
`
