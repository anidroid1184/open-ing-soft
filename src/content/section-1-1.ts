import { bin, bool, let_, num, print, ref, set, str } from '../lang/ast.ts'
import { tx, type SectionContent } from './types.ts'

export const section11: SectionContent = {
  stops: [
    {
      id: '1.1-a', kind: 'lesson', title: tx('Un programa es una lista de pasos', 'A program is a list of steps', '程序是一串步骤'),
      steps: [
        {
          kind: 'watch',
          title: tx('Paso a paso, de arriba abajo', 'Step by step, from top to bottom', '一步一步，从上到下'),
          text: tx(
            'Un programa es una lista de instrucciones. El computador las sigue en orden, una por una. Esta instrucción muestra un texto en la pantalla.',
            'A program is a list of instructions. The computer follows them in order, one by one. This instruction shows a text on the screen.',
            '程序就是一串指令，计算机按顺序一条一条执行。下面这条指令会在屏幕上显示一段文字。'),
          body: (w) => [print(str(w('Prendo la estufa', 'Turn on the stove', '打开炉子'))), print(str(w('Pongo la olla', 'Put the pot on', '放上锅'))), print(str(w('Sirvo el café', 'Pour the coffee', '倒咖啡')))],
          notes: {
            python: tx('En Python se escribe print, que significa imprimir.', 'In Python you write print.', '在 Python 里写 print，意思是“打印”。'),
            javascript: tx('En JavaScript se escribe console.log.', 'In JavaScript you write console.log.', '在 JavaScript 里写 console.log。'),
            java: tx('En Java se escribe System.out.println, y cada instrucción termina en punto y coma.', 'In Java you write System.out.println, and every instruction ends with a semicolon.', '在 Java 里写 System.out.println，每条指令以分号结尾。'),
            cpp: tx('En C++ se escribe cout, y endl salta a la línea siguiente.', 'In C++ you write cout, and endl moves to the next line.', '在 C++ 里写 cout，endl 表示换行。'),
            go: tx('En Go se escribe fmt.Println.', 'In Go you write fmt.Println.', '在 Go 里写 fmt.Println。'),
            rust: tx('En Rust se escribe println!, con signo de exclamación.', 'In Rust you write println!, with an exclamation mark.', '在 Rust 里写 println!，带感叹号。'),
          },
        },
        {
          kind: 'predict', body: (w) => [print(str(w('uno', 'one', '一'))), print(str(w('dos', 'two', '二')))],
          wrong: [tx('dos\nuno', 'two\none', '二\n一'), tx('uno dos', 'one two', '一 二')],
          why: tx('La primera línea va primero, y cada una se muestra en su propio renglón.', 'The first line goes first, and each one is shown on its own row.', '第一行先执行，每行输出各占一行。'),
        },
        {
          kind: 'order', ask: tx('Ordena los pasos para sembrar una planta', 'Put the steps to grow a plant in order', '把种花的步骤排好'),
          body: (w) => [print(str(w('1. Abro un hueco', '1. Dig a hole', '1. 挖个坑'))), print(str(w('2. Pongo la semilla', '2. Drop the seed', '2. 放种子'))), print(str(w('3. Echo agua', '3. Add water', '3. 浇水')))],
        },
        {
          kind: 'code', ask: tx('Tu primer programa: muestra el texto Hola, mundo', 'Your first program: show the text Hello, world', '你的第一个程序：显示 你好，世界'),
          start: (w) => [print(str(w('Hola', 'Hello', '你好')))], solution: (w) => [print(str(w('Hola, mundo', 'Hello, world', '你好，世界')))],
          hint: tx('Cambia solo lo que está entre las comillas.', 'Change only what is between the quotes.', '只改引号里面的内容。'),
        },
      ],
    },
    {
      id: '1.1-b', kind: 'lesson', title: tx('Una variable es una caja con nombre', 'A variable is a box with a name', '变量是一个有名字的盒子'),
      steps: [
        {
          kind: 'watch',
          title: tx('Guardar para usar después', 'Keep it to use it later', '先存起来，以后再用'),
          text: tx(
            'Una variable guarda un dato con un nombre. El signo = mete el valor de la derecha en la caja de la izquierda. Después basta con escribir el nombre para usarlo.',
            'A variable keeps a piece of data under a name. The = sign puts the value on the right into the box on the left. After that, writing the name is enough to use it.',
            '变量用一个名字保存数据。等号 = 把右边的值放进左边的盒子。之后写出名字就能使用它。'),
          body: (w) => [let_(w('puntos', 'points'), num(10)), print(ref(w('puntos', 'points'))), print(str(w('Tienes', 'You have', '你有')), ref(w('puntos', 'points')))],
          notes: {
            python: tx('En Python basta con el nombre, el = y el valor.', 'In Python the name, the = and the value are enough.', '在 Python 里只需要名字、= 和值。'),
            javascript: tx('En JavaScript, const crea una caja que no va a cambiar.', 'In JavaScript, const creates a box that will not change.', '在 JavaScript 里，const 创建一个不会改变的盒子。'),
            java: tx('En Java se escribe primero el tipo: int es un número entero.', 'In Java you write the type first: int is a whole number.', '在 Java 里先写类型：int 是整数。'),
            cpp: tx('En C++ se escribe primero el tipo: int es un número entero.', 'In C++ you write the type first: int is a whole number.', '在 C++ 里先写类型：int 是整数。'),
            go: tx('En Go, := crea la variable. Si nunca la usas, el programa no arranca.', 'In Go, := creates the variable. If you never use it, the program does not start.', '在 Go 里，:= 创建变量。如果从不使用它，程序就无法启动。'),
            rust: tx('En Rust, let crea la variable. Los {} marcan dónde va su valor.', 'In Rust, let creates the variable. The {} mark where its value goes.', '在 Rust 里，let 创建变量，{} 标出值的位置。'),
          },
        },
        {
          kind: 'predict', body: (w) => [let_(w('color', 'color'), str(w('azul', 'blue', '蓝色'))), print(ref('color'))],
          wrong: ['color', tx('"azul"', '"blue"', '"蓝色"')],
          why: tx('Sin comillas es el nombre de la caja, así que se muestra lo que hay adentro.', 'Without quotes it is the name of the box, so what is inside is shown.', '没有引号就是盒子的名字，所以显示的是里面的内容。'),
        },
        {
          kind: 'choose', ask: tx('Vas a guardar cuántas sillas hay. ¿Cuál nombre se entiende mejor?', 'You will store how many chairs there are. Which name is clearest?', '要保存椅子的数量，哪个名字最清楚？'),
          right: tx('cantidad_sillas', 'chair_count', 'chair_count'), wrong: [tx('dato2', 'data2', 'data2'), tx('numero_guardado', 'stored_number', 'stored_number'), tx('mi_variable_nueva', 'my_new_variable', 'my_new_variable')],
          why: tx('El nombre dice qué hay adentro. Quien lea el código te lo va a agradecer, y muchas veces serás tú.', 'The name says what is inside. Whoever reads the code will thank you, and often that is you.', '名字说明了里面是什么。读代码的人会感谢你，而那个人往往就是你自己。'),
        },
        {
          kind: 'fill', ask: tx('Completa para que muestre 25', 'Complete it so that it shows 25', '补全代码，让它显示 25'),
          body: (w, hole) => [let_(w('edad', 'age'), num(25)), let_(w('altura', 'height'), num(170)), print(hole), print(str(w('Altura:', 'Height:', '身高：')), ref(w('altura', 'height')))],
          right: (w) => ref(w('edad', 'age')), wrong: (w) => [ref(w('altura', 'height')), str(w('edad', 'age'))],
        },
        {
          kind: 'code', ask: tx('Crea la variable ciudad con el valor "Cali" y muéstrala', 'Create the variable city with the value "Cali" and show it', '创建变量 city，值为 "Cali"，并显示它'),
          start: () => [], solution: (w) => [let_(w('ciudad', 'city'), str('Cali')), print(ref(w('ciudad', 'city')))],
          hint: tx('Son dos líneas: una crea la caja y la otra la muestra.', 'It takes two lines: one creates the box and the other shows it.', '需要两行：一行创建盒子，一行显示它。'),
        },
      ],
    },
    {
      id: '1.1-c', kind: 'lesson', title: tx('Cada dato tiene su tipo', 'Every value has a type', '每个数据都有类型'),
      steps: [
        {
          kind: 'watch',
          title: tx('Cuatro tipos para empezar', 'Four types to get started', '先认识四种类型'),
          text: tx(
            'Los textos van entre comillas. Los números van sin comillas y pueden ser enteros o decimales. Un valor lógico solo puede ser verdadero o falso.',
            'Texts go between quotes. Numbers have no quotes and can be whole or decimal. A logical value can only be true or false.',
            '文本要加引号。数字不加引号，可以是整数或小数。逻辑值只有真和假两种。'),
          body: (w) => [let_(w('nombre', 'name'), str('Ana')), let_(w('edad', 'age'), num(30)), let_(w('altura', 'height'), num(1.65)), let_(w('estudia', 'studies'), bool(true)),
            print(ref(w('nombre', 'name')), ref(w('edad', 'age'))), print(ref(w('altura', 'height')), ref(w('estudia', 'studies')))],
          notes: {
            python: tx('Python descubre el tipo solo. True y False llevan mayúscula.', 'Python finds out the type by itself. True and False are capitalized.', 'Python 会自己判断类型。True 和 False 首字母大写。'),
            javascript: tx('JavaScript descubre el tipo solo, y usa uno solo para todos los números.', 'JavaScript finds out the type by itself, and uses a single one for all numbers.', 'JavaScript 会自己判断类型，所有数字共用一种类型。'),
            java: tx('En Java: String, int, double y boolean.', 'In Java: String, int, double and boolean.', '在 Java 里：String、int、double 和 boolean。'),
            cpp: tx('En C++: string, int, double y bool.', 'In C++: string, int, double and bool.', '在 C++ 里：string、int、double 和 bool。'),
            go: tx('Con := Go descubre el tipo, y ya no lo deja cambiar.', 'With := Go finds out the type, and it can no longer change.', '用 := 时 Go 会判断类型，之后不能再改。'),
            rust: tx('Rust descubre el tipo y nunca mezcla enteros con decimales por su cuenta.', 'Rust finds out the type and never mixes whole and decimal numbers on its own.', 'Rust 会判断类型，而且从不自动混合整数和小数。'),
          },
        },
        {
          kind: 'sort', ask: tx('¿De qué tipo es cada dato?', 'What type is each value?', '每个数据是什么类型？'),
          buckets: [tx('Texto', 'Text', '文本'), tx('Número', 'Number', '数字'), tx('Verdadero o falso', 'True or false', '真或假')],
          items: [[tx('"Bogotá"', '"Bogotá"', '"北京"'), 0], [tx('42', '42', '42'), 1], [tx('¿Está abierto?', 'Is it open?', '开门了吗？'), 2], [tx('"42"', '"42"', '"42"'), 0], [tx('3.5', '3.5', '3.5'), 1]],
          why: tx('"42" lleva comillas: es un texto, y no se puede sumar como un número.', '"42" has quotes: it is a text, and it does not add up like a number.', '"42" 有引号，是文本，不能像数字那样相加。'),
        },
        {
          kind: 'predict', body: () => [print(str('2 + 3')), print(bin(num(2), '+', num(3)))], wrong: ['5\n5', '2 + 3\n2 + 3'],
          why: tx('Entre comillas se muestra tal cual. Sin comillas, el computador hace la cuenta.', 'Between quotes it is shown as is. Without quotes, the computer does the sum.', '引号里的内容原样显示；没有引号，计算机会计算结果。'),
        },
        {
          kind: 'choose', ask: tx('¿Qué tipo usarías para un número de teléfono?', 'Which type would you use for a phone number?', '电话号码应该用什么类型？'),
          right: tx('Texto', 'Text', '文本'), wrong: [tx('Número entero', 'Whole number', '整数'), tx('Verdadero o falso', 'True or false', '真或假')],
          why: tx('No se suman teléfonos, y algunos empiezan por 0 o por +. Un número perdería eso.', 'You never add phone numbers, and some start with 0 or +. A number would lose that.', '电话号码不用来计算，而且可能以 0 或 + 开头，用数字会丢掉这些。'),
        },
        {
          kind: 'code', ask: tx('Crea precio con el valor 4.5 y muéstralo', 'Create price with the value 4.5 and show it', '创建变量 price，值为 4.5，并显示它'),
          start: (w) => [let_(w('producto', 'product'), str(w('Jugo', 'Juice', '果汁'))), print(ref(w('producto', 'product')))],
          solution: (w) => [let_(w('producto', 'product'), str(w('Jugo', 'Juice', '果汁'))), print(ref(w('producto', 'product'))), let_(w('precio', 'price'), num(4.5)), print(ref(w('precio', 'price')))],
          hint: tx('Los decimales se escriben con punto y sin comillas.', 'Decimals are written with a dot and without quotes.', '小数用点号书写，不加引号。'),
        },
      ],
    },
    {
      id: '1.1-d', kind: 'lesson', title: tx('Las variables cambian', 'Variables change', '变量会变化'),
      steps: [
        {
          kind: 'watch',
          title: tx('El valor nuevo reemplaza al anterior', 'The new value replaces the old one', '新值替换旧值'),
          text: tx(
            'Primero se calcula la parte derecha con el valor que hay ahora. Luego el resultado entra en la caja, y el valor anterior se pierde.',
            'First the right side is worked out with the current value. Then the result goes into the box, and the old value is lost.',
            '先用当前的值算出右边，然后把结果放进盒子，旧值就没有了。'),
          body: (w) => [let_(w('vidas', 'lives'), num(3), true), print(str(w('Vidas:', 'Lives:', '生命：')), ref(w('vidas', 'lives'))), set(w('vidas', 'lives'), bin(ref(w('vidas', 'lives')), '-', num(1))), print(str(w('Vidas:', 'Lives:', '生命：')), ref(w('vidas', 'lives')))],
          notes: {
            python: tx('En Python crear y cambiar se escriben igual.', 'In Python creating and changing look the same.', '在 Python 里，创建和修改的写法一样。'),
            javascript: tx('Si va a cambiar, se crea con let en vez de const.', 'If it is going to change, create it with let instead of const.', '如果会改变，就用 let 而不是 const 创建。'),
            java: tx('El tipo se escribe solo al crearla, no al cambiarla.', 'The type is written only when you create it, not when you change it.', '只有创建时写类型，修改时不写。'),
            cpp: tx('El tipo se escribe solo al crearla, no al cambiarla.', 'The type is written only when you create it, not when you change it.', '只有创建时写类型，修改时不写。'),
            go: tx('Se crea con := y se cambia con = a secas.', 'Create it with := and change it with a plain =.', '创建用 :=，修改用 =。'),
            rust: tx('En Rust nada cambia sin permiso: let mut autoriza el cambio.', 'In Rust nothing changes without permission: let mut allows it.', '在 Rust 里没有许可就不能改变：let mut 表示允许。'),
          },
        },
        {
          kind: 'predict', body: () => [let_('a', num(5), true), set('a', bin(ref('a'), '+', num(2))), set('a', bin(ref('a'), '*', num(10))), print(ref('a'))], wrong: ['25', '7', '5'],
          why: tx('5 pasa a ser 7, y 7 por 10 es 70.', '5 becomes 7, and 7 times 10 is 70.', '5 变成 7，7 乘以 10 等于 70。'),
        },
        {
          kind: 'predict', body: () => [let_('a', num(1), true), let_('b', ref('a')), set('a', num(9)), print(ref('a'), ref('b'))], wrong: ['9 9', '1 1'],
          why: tx('b recibió una copia del valor. Cambiar a después no la toca.', 'b received a copy of the value. Changing a later does not touch it.', 'b 得到的是值的副本，之后改变 a 不会影响它。'),
        },
        {
          kind: 'order', ask: tx('Ordena para que muestre 8', 'Put it in order so that it shows 8', '排好顺序，让它显示 8'),
          body: () => [let_('n', num(3), true), set('n', bin(ref('n'), '+', num(1))), set('n', bin(ref('n'), '*', num(2))), print(ref('n'))],
        },
        {
          kind: 'code', ask: tx('El jugador ganó 50 puntos. Súmalos a puntos antes de mostrarlo', 'The player won 50 points. Add them to points before showing it', '玩家赢得 50 分。在显示之前把它加到 points 上'),
          start: (w) => [let_(w('puntos', 'points'), num(120), true), print(ref(w('puntos', 'points')))],
          solution: (w) => [let_(w('puntos', 'points'), num(120), true), set(w('puntos', 'points'), bin(ref(w('puntos', 'points')), '+', num(50))), print(ref(w('puntos', 'points')))],
          inputs: (w) => [{ [w('puntos', 'points')]: 0 }, { [w('puntos', 'points')]: 900 }],
          hint: tx('El valor nuevo es el que ya había más 50.', 'The new value is the one already there plus 50.', '新值等于原来的值加 50。'),
        },
      ],
    },
    {
      id: '1.1-lab', kind: 'lab', title: tx('El recibo de la tienda', 'The shop receipt', '商店小票'),
      steps: [
        {
          kind: 'code', ask: tx('Guarda en total el precio por la cantidad, y muéstralo', 'Store the price times the quantity in total, and show it', '把价格乘以数量存进 total，并显示它'),
          start: (w) => [let_(w('precio', 'price'), num(4)), let_(w('cantidad', 'quantity'), num(3)), print(ref(w('precio', 'price')), ref(w('cantidad', 'quantity')))],
          solution: (w) => [let_(w('precio', 'price'), num(4)), let_(w('cantidad', 'quantity'), num(3)), print(ref(w('precio', 'price')), ref(w('cantidad', 'quantity'))), let_('total', bin(ref(w('precio', 'price')), '*', ref(w('cantidad', 'quantity')))), print(ref('total'))],
          inputs: (w) => [{ [w('precio', 'price')]: 10, [w('cantidad', 'quantity')]: 7 }],
          hint: tx('Multiplicar se escribe con *. Deja la línea que ya está y agrega dos.', 'Multiply is written with *. Keep the line that is already there and add two.', '乘法写作 *。保留已有的那一行，再加两行。'),
        },
        {
          kind: 'code', ask: tx('Ahora el domicilio: súmale envio al total antes de mostrarlo', 'Now the delivery: add shipping to total before showing it', '再加上运费：显示之前把 shipping 加到 total'),
          start: (w) => [let_('total', num(12), true), let_(w('envio', 'shipping'), num(5)), print(str(w('Envío:', 'Shipping:', '运费：')), ref(w('envio', 'shipping'))), print(str('Total:'), ref('total'))],
          solution: (w) => [let_('total', num(12), true), let_(w('envio', 'shipping'), num(5)), print(str(w('Envío:', 'Shipping:', '运费：')), ref(w('envio', 'shipping'))), set('total', bin(ref('total'), '+', ref(w('envio', 'shipping')))), print(str('Total:'), ref('total'))],
          inputs: (w) => [{ total: 30, [w('envio', 'shipping')]: 8 }],
          hint: tx('total pasa a valer total más envio.', 'total becomes total plus shipping.', 'total 变成 total 加 shipping。'),
        },
        {
          kind: 'code', ask: tx('El cliente paga con 20. Calcula la devuelta y muéstrala así: Devuelta: 3', 'The customer pays with 20. Work out the change and show it like this: Change: 3', '顾客付了 20。算出找零，并这样显示：找零： 3'),
          start: (w) => [let_('total', num(17)), let_(w('pago', 'paid'), num(20)), print(str('Total:'), ref('total')), print(str(w('Pago:', 'Paid:', '付款：')), ref(w('pago', 'paid')))],
          solution: (w) => [let_('total', num(17)), let_(w('pago', 'paid'), num(20)), print(str('Total:'), ref('total')), print(str(w('Pago:', 'Paid:', '付款：')), ref(w('pago', 'paid'))), let_(w('devuelta', 'change'), bin(ref(w('pago', 'paid')), '-', ref('total'))), print(str(w('Devuelta:', 'Change:', '找零：')), ref(w('devuelta', 'change')))],
          inputs: (w) => [{ total: 41, [w('pago', 'paid')]: 50 }],
          hint: tx('Crea una variable para la resta y muéstrala junto a su texto, como en las líneas de arriba.', 'Create a variable for the subtraction and show it next to its text, like the lines above.', '为减法结果创建一个变量，像上面几行那样和文字一起显示。'),
        },
      ],
    },
    {
      id: '1.1-desk', kind: 'desk', title: tx('Una app para prestar bicicletas', 'An app to lend bikes', '自行车租借应用'),
      steps: [
        {
          kind: 'sort', ask: tx('Análisis: para cobrar un préstamo, ¿qué datos hacen falta?', 'Analysis: to charge for a ride, which data do you need?', '分析：要计算一次租借的费用，需要哪些数据？'),
          buckets: [tx('Se necesita', 'Needed', '需要'), tx('Sobra', 'Not needed', '不需要')],
          items: [[tx('Minutos de uso', 'Minutes used', '使用分钟数'), 0], [tx('Color de la bici', 'Bike colour', '车的颜色'), 1], [tx('Precio por minuto', 'Price per minute', '每分钟价格'), 0], [tx('Clima del día', 'Weather that day', '当天天气'), 1], [tx('Quién la tomó', 'Who took it', '借车人'), 0]],
          why: tx('Analizar es separar lo que el problema pide de lo que solo es interesante. Cada dato de más hay que pedirlo, guardarlo y cuidarlo.', 'Analysis means separating what the problem asks for from what is merely interesting. Every extra piece of data has to be requested, stored and protected.', '分析就是把问题真正需要的和仅仅有趣的分开。多一项数据，就要多收集、保存和保护一项。'),
        },
        {
          kind: 'sort', ask: tx('Diseño: elige el tipo de cada variable', 'Design: pick the type of each variable', '设计：为每个变量选择类型'),
          buckets: [tx('Texto', 'Text', '文本'), tx('Entero', 'Whole', '整数'), tx('Decimal', 'Decimal', '小数'), tx('Verdadero o falso', 'True or false', '真或假')],
          items: [[tx('Nombre de la persona', 'Name of the person', '人名'), 0], [tx('Minutos completos', 'Full minutes', '整分钟数'), 1], [tx('Distancia en km', 'Distance in km', '公里数'), 2], [tx('¿Ya la devolvió?', 'Already returned?', '已归还？'), 3]],
        },
        {
          kind: 'choose', ask: tx('Decisión: ¿dónde guardas el precio por minuto?', 'Decision: where do you keep the price per minute?', '决定：每分钟价格应该放在哪里？'),
          right: tx('En una sola variable, y todo el programa la usa', 'In a single variable that the whole program uses', '放在一个变量里，整个程序都使用它'),
          wrong: [tx('Escribo el número en cada cuenta', 'I write the number in every calculation', '在每次计算里都写这个数字'), tx('En un texto junto al nombre del cliente, para verlo', 'In a text next to the customer name, to see it', '和顾客姓名一起存成文本，方便查看'), tx('En una variable distinta para cada cliente que llega', 'In a different variable for each customer who arrives', '每来一位顾客就用一个新的变量')],
          why: tx('Cuando el precio cambie, lo corriges en un solo lugar. Esa idea sostiene la arquitectura de sistemas enormes.', 'When the price changes, you fix it in one place. That idea holds up the architecture of huge systems.', '价格变化时只改一个地方。这个想法支撑着大型系统的架构。'),
        },
      ],
    },
    {
      id: '1.1-boss', kind: 'boss', title: tx('Evaluación de la sección', 'Section evaluation', '本节测评'),
      steps: [
        { kind: 'predict', body: () => [let_('x', num(4), true), set('x', bin(ref('x'), '+', ref('x'))), print(str('x'), ref('x'))], wrong: ['8 8', 'x 4', '4 8'] },
        { kind: 'sort', ask: tx('Rápido: ¿texto o número?', 'Quick: text or number?', '快：文本还是数字？'), buckets: [tx('Texto', 'Text', '文本'), tx('Número', 'Number', '数字')], items: [[tx('"100"', '"100"', '"100"'), 0], [tx('100', '100', '100'), 1], [tx('"3 + 3"', '"3 + 3"', '"3 + 3"'), 0], [tx('0.5', '0.5', '0.5'), 1]] },
        {
          kind: 'fill', ask: tx('Completa para que muestre 15', 'Complete it so that it shows 15', '补全代码，让它显示 15'),
          body: (_w, hole) => [let_('a', num(5)), let_('b', num(10)), let_('c', hole), print(ref('c')), print(ref('a'), ref('b'))],
          right: () => bin(ref('a'), '+', ref('b')), wrong: () => [bin(ref('b'), '-', ref('a')), bin(ref('a'), '*', ref('b'))],
        },
        { kind: 'predict', body: () => [let_('a', num(1), true), let_('b', num(2), true), set('a', ref('b')), set('b', ref('a')), print(ref('a'), ref('b'))], wrong: ['2 1', '1 2', '1 1'], why: tx('El 1 se perdió en el primer cambio. Para intercambiar hace falta una tercera caja.', 'The 1 was lost in the first change. Swapping needs a third box.', '第一次赋值时 1 就丢了。要交换两个值，需要第三个盒子。') },
        {
          kind: 'code', ask: tx('Remátalo: intercambia a y b usando la caja temporal', 'Finish it off: swap a and b using the temporary box', '最后一击：用临时盒子交换 a 和 b'),
          start: () => [let_('a', num(1), true), let_('b', num(2), true), let_('temp', ref('a')), print(ref('temp')), print(ref('a'), ref('b'))],
          solution: () => [let_('a', num(1), true), let_('b', num(2), true), let_('temp', ref('a')), print(ref('temp')), set('a', ref('b')), set('b', ref('temp')), print(ref('a'), ref('b'))],
          inputs: () => [{ a: 30, b: 7 }],
          hint: tx('temp ya guardó el valor de a. Ahora a recibe b, y b recibe temp.', 'temp already kept the value of a. Now a receives b, and b receives temp.', 'temp 已经保存了 a 的值。现在 a 接收 b，b 接收 temp。'),
        },
      ],
    },
  ],
  exam: [
    { lesson: 0, make: (r) => { const a = r(1, 9), b = r(11, 19); return { kind: 'predict', body: () => [print(num(a)), print(num(b))], wrong: [`${b}\n${a}`, `${a} ${b}`, `${a + b}`] } } },
    { lesson: 1, make: (r) => { const a = r(10, 99); return { kind: 'predict', body: (w) => [let_(w('nota', 'grade'), num(a)), print(str(w('nota', 'grade')), ref(w('nota', 'grade')))], wrong: [`${a} ${a}`, tx('nota nota', 'grade grade', 'grade grade'), String(a)] } } },
    { lesson: 1, make: () => ({ kind: 'choose', ask: tx('¿Qué hace el signo = en un programa?', 'What does the = sign do in a program?', '程序里的 = 有什么作用？'), right: tx('Guarda el valor de la derecha en el nombre de la izquierda', 'Stores the value on the right in the name on the left', '把右边的值存进左边的名字'), wrong: [tx('Pregunta si los dos lados son iguales', 'Asks whether both sides are equal', '询问两边是否相等'), tx('Muestra el resultado en pantalla', 'Shows the result on the screen', '在屏幕上显示结果')] }) },
    { lesson: 1, make: () => ({ kind: 'choose', ask: tx('¿Cuál es el mejor nombre para la edad de un cliente?', 'Which is the best name for the age of a customer?', '保存顾客年龄，哪个名字最好？'), right: tx('edad_cliente', 'customer_age', 'customer_age'), wrong: [tx('e', 'a', 'a'), tx('variable1', 'variable1', 'variable1'), tx('cosa', 'thing', 'thing')] }) },
    { lesson: 2, make: (r) => { const a = r(2, 9), b = r(2, 9); return { kind: 'predict', body: () => [print(str(`${a} + ${b}`)), print(bin(num(a), '+', num(b)))], wrong: [`${a + b}\n${a + b}`, `${a} + ${b}\n${a} + ${b}`] } } },
    { lesson: 2, make: () => ({ kind: 'choose', ask: tx('¿Qué tipo usarías para saber si una puerta está abierta?', 'Which type would you use to know whether a door is open?', '要记录门是否开着，应该用什么类型？'), right: tx('Verdadero o falso', 'True or false', '真或假'), wrong: [tx('Texto', 'Text', '文本'), tx('Decimal', 'Decimal', '小数')] }) },
    { lesson: 2, make: () => ({ kind: 'choose', ask: tx('¿Cuál de estos es un texto?', 'Which of these is a text?', '下面哪个是文本？'), right: tx('"7"', '"7"', '"7"'), wrong: [tx('7', '7', '7'), tx('7.0', '7.0', '7.0')] }) },
    { lesson: 3, make: (r) => { const a = r(3, 9), b = r(2, 5); return { kind: 'predict', body: () => [let_('n', num(a), true), set('n', bin(ref('n'), '+', num(b))), set('n', bin(ref('n'), '*', num(2))), print(ref('n'))], wrong: [String(a + b * 2), String(a + b), String((a + b) * 2 + 1)] } } },
    { lesson: 3, make: (r) => { const a = r(1, 9), b = r(20, 40); return { kind: 'predict', body: () => [let_('a', num(a), true), let_('b', ref('a')), set('a', num(b)), print(ref('a'), ref('b'))], wrong: [`${b} ${b}`, `${a} ${a}`, `${a} ${b}`] } } },
    { lesson: 3, make: (r) => { const a = r(20, 60), b = r(2, 9); return { kind: 'predict', body: () => [let_('n', num(a), true), set('n', bin(ref('n'), '-', num(b))), set('n', bin(ref('n'), '-', num(b))), print(ref('n'))], wrong: [String(a - b), String(a), String(a + b * 2)] } } },
    { lesson: 3, make: (r) => { const a = r(2, 6), b = r(2, 6) + 6; return { kind: 'predict', body: () => [let_('x', num(a)), let_('y', num(b)), print(bin(ref('x'), '+', bin(ref('y'), '*', num(2))))], wrong: [String((a + b) * 2), String(a + b), `${a + b}2`] } } },
  ],
  examCode: [
    {
      kind: 'code', ask: tx('Guarda en area la base por la altura, y muéstrala', 'Store the base times the height in area, and show it', '把底乘以高存进 area，并显示它'),
      start: (w) => [let_('base', num(6)), let_(w('altura', 'height'), num(4)), print(ref('base'), ref(w('altura', 'height')))],
      solution: (w) => [let_('base', num(6)), let_(w('altura', 'height'), num(4)), print(ref('base'), ref(w('altura', 'height'))), let_('area', bin(ref('base'), '*', ref(w('altura', 'height')))), print(ref('area'))],
      inputs: (w) => [{ base: 9, [w('altura', 'height')]: 11 }], hint: tx('', '', ''),
    },
    {
      kind: 'code', ask: tx('Quita 15 a saldo antes de mostrarlo', 'Take 15 away from balance before showing it', '显示之前从 balance 减去 15'),
      start: (w) => [let_(w('saldo', 'balance'), num(80), true), print(ref(w('saldo', 'balance')))],
      solution: (w) => [let_(w('saldo', 'balance'), num(80), true), set(w('saldo', 'balance'), bin(ref(w('saldo', 'balance')), '-', num(15))), print(ref(w('saldo', 'balance')))],
      inputs: (w) => [{ [w('saldo', 'balance')]: 200 }], hint: tx('', '', ''),
    },
  ],
}
