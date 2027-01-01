import { bin, bool, if_, let_, not, num, print, ref, set, str } from '../lang/ast.ts'
import { tx, type Body, type SectionContent, type Word } from './types.ts'

const age = (w: Word) => w('edad', 'age')
const yes = (w: Word) => str(w('Entra', 'Come in', '请进'))
const no = (w: Word) => str(w('No entra', 'Stay out', '不能进'))

const ticket: Body = (w) => [
  let_(age(w), num(8)),
  if_(bin(ref(age(w)), '<', num(5)), [print(num(0))], [if_(bin(ref(age(w)), '<', num(12)), [print(num(6))], [print(num(10))])]),
]

export const section12: SectionContent = {
  stops: [
    {
      id: '1.2-a', kind: 'lesson', title: tx('Preguntas de sí o no', 'Yes or no questions', '是或否的问题'),
      steps: [
        {
          kind: 'watch', title: tx('Comparar da verdadero o falso', 'Comparing gives true or false', '比较的结果是真或假'),
          text: tx(
            'El programa puede comparar dos valores. La respuesta siempre es verdadero o falso, y se puede guardar en una variable como cualquier otro dato.',
            'The program can compare two values. The answer is always true or false, and it can be stored in a variable like any other data.',
            '程序可以比较两个值。答案永远是真或假，也可以像其他数据一样存进变量。'),
          body: (w) => [let_(age(w), num(20)), let_(w('mayor', 'adult'), bin(ref(age(w)), '>=', num(18))), print(ref(w('mayor', 'adult'))), print(bin(ref(age(w)), '==', num(30)))],
        },
        {
          kind: 'choose', ask: tx('¿Cuál pregunta si dos valores son iguales?', 'Which one asks whether two values are equal?', '哪个符号询问两个值是否相等？'),
          right: tx('Dos o tres signos seguidos: ==', 'Two or three signs together: ==', '连写的等号：=='), wrong: [tx('Un solo signo: =', 'A single sign: =', '一个等号：='), tx('>=', '>=', '>=')],
          why: tx('Un solo = guarda un valor. Para preguntar se usa ==, y en JavaScript ===.', 'A single = stores a value. To ask, use ==, or === in JavaScript.', '一个 = 是存值。询问要用 ==，在 JavaScript 里用 ===。'),
        },
        { kind: 'predict', body: () => [let_('n', num(10)), print(bin(ref('n'), '>', num(10)), bin(ref('n'), '>=', num(10)))], wrong: ['true true', 'true false', 'false false'], why: tx('10 no es mayor que 10, pero sí es mayor o igual.', '10 is not greater than 10, but it is greater than or equal to it.', '10 不大于 10，但大于或等于 10。') },
        {
          kind: 'fill', ask: tx('Completa para que muestre verdadero', 'Complete it so that it shows true', '补全代码，让它显示真'),
          body: (w, hole) => [let_(w('nota', 'grade'), num(7)), print(ref(w('nota', 'grade'))), print(hole)],
          right: (w) => bin(ref(w('nota', 'grade')), '<', num(10)), wrong: (w) => [bin(ref(w('nota', 'grade')), '>', num(7)), bin(ref(w('nota', 'grade')), '==', num(10))],
        },
        {
          kind: 'code', ask: tx('Muestra si temperatura es mayor que 30', 'Show whether temperature is greater than 30', '显示 temperature 是否大于 30'),
          start: (w) => [let_(w('temperatura', 'temperature'), num(34)), print(ref(w('temperatura', 'temperature')))],
          solution: (w) => [let_(w('temperatura', 'temperature'), num(34)), print(ref(w('temperatura', 'temperature'))), print(bin(ref(w('temperatura', 'temperature')), '>', num(30)))],
          inputs: (w) => [{ [w('temperatura', 'temperature')]: 30 }, { [w('temperatura', 'temperature')]: 12 }],
          hint: tx('Agrega una línea que muestre la comparación, sin comillas.', 'Add a line that shows the comparison, without quotes.', '加一行，直接显示这个比较，不要引号。'),
        },
      ],
    },
    {
      id: '1.2-b', kind: 'lesson', title: tx('Un camino u otro', 'One way or the other', '这条路或那条路'),
      steps: [
        {
          kind: 'watch', title: tx('Si se cumple, por aquí', 'If it is true, this way', '如果成立，走这边'),
          text: tx(
            'if significa «si». Cuando la condición es verdadera se sigue el primer bloque. Cuando es falsa se sigue el de else, que significa «si no». Nunca los dos.',
            'When the condition of the if is true, the first block is followed. When it is false, the one in else is. Never both.',
            'if 的意思是“如果”。条件为真时执行第一个代码块，为假时执行 else（“否则”）的代码块，绝不会两个都执行。'),
          body: (w) => [let_(age(w), num(15)), if_(bin(ref(age(w)), '>=', num(18)), [print(yes(w))], [print(no(w))]), print(str(w('Fin', 'End', '结束')))],
          notes: {
            python: tx('En Python, los espacios al inicio de la línea dicen qué pertenece al if.', 'In Python, the spaces at the start of the line say what belongs to the if.', '在 Python 里，行首的空格表示哪些代码属于 if。'),
            javascript: tx('La condición va entre paréntesis y el bloque entre llaves.', 'The condition goes in parentheses and the block in braces.', '条件写在圆括号里，代码块写在花括号里。'),
            java: tx('La condición va entre paréntesis y el bloque entre llaves.', 'The condition goes in parentheses and the block in braces.', '条件写在圆括号里，代码块写在花括号里。'),
            cpp: tx('La condición va entre paréntesis y el bloque entre llaves.', 'The condition goes in parentheses and the block in braces.', '条件写在圆括号里，代码块写在花括号里。'),
            go: tx('En Go no hacen falta paréntesis, y la llave va en la misma línea.', 'Go needs no parentheses, and the brace goes on the same line.', 'Go 不需要圆括号，花括号必须在同一行。'),
            rust: tx('En Rust no hacen falta paréntesis, pero las llaves sí.', 'Rust needs no parentheses, but it does need the braces.', 'Rust 不需要圆括号，但必须有花括号。'),
          },
        },
        { kind: 'predict', body: (w) => [let_(w('lluvia', 'rain'), bool(false)), if_(ref(w('lluvia', 'rain')), [print(str(w('Paraguas', 'Umbrella', '雨伞')))], [print(str(w('Gafas', 'Sunglasses', '墨镜')))])], wrong: [tx('Paraguas', 'Umbrella', '雨伞'), tx('Paraguas\nGafas', 'Umbrella\nSunglasses', '雨伞\n墨镜')] },
        { kind: 'predict', body: (w) => [let_('n', num(3)), if_(bin(ref('n'), '>', num(5)), [print(str(w('grande', 'big', '大')))]), print(str(w('listo', 'done', '完成')))], wrong: [tx('grande\nlisto', 'big\ndone', '大\n完成'), tx('grande', 'big', '大')], why: tx('Un if puede no tener else. Si la condición es falsa, se salta el bloque y sigue.', 'An if may have no else. If the condition is false, the block is skipped and the program goes on.', 'if 可以没有 else。条件为假时跳过代码块，继续往下执行。') },
        {
          kind: 'code', ask: tx('Si saldo alcanza para precio, muestra Comprado. Si no, muestra Sin saldo', 'If balance covers price, show Bought. Otherwise, show No balance', '如果 balance 够付 price，显示 已购买，否则显示 余额不足'),
          start: (w) => [let_(w('saldo', 'balance'), num(50)), let_(w('precio', 'price'), num(30)), if_(bin(ref(w('saldo', 'balance')), '<', ref(w('precio', 'price'))), [print(str(w('Comprado', 'Bought', '已购买')))])],
          solution: (w) => [let_(w('saldo', 'balance'), num(50)), let_(w('precio', 'price'), num(30)), if_(bin(ref(w('saldo', 'balance')), '>=', ref(w('precio', 'price'))), [print(str(w('Comprado', 'Bought', '已购买')))], [print(str(w('Sin saldo', 'No balance', '余额不足')))])],
          inputs: (w) => [{ [w('saldo', 'balance')]: 10 }, { [w('saldo', 'balance')]: 30 }], needs: ['if'],
          hint: tx('La comparación está al revés y falta el else. Piensa también qué pasa si son iguales.', 'The comparison is the wrong way round and the else is missing. Think about what happens when they are equal too.', '比较写反了，还缺少 else。也想想两者相等时会怎样。'),
        },
      ],
    },
    {
      id: '1.2-c', kind: 'lesson', title: tx('Varias puertas en fila', 'Several doors in a row', '一排门'),
      steps: [
        {
          kind: 'watch', title: tx('Gana la primera que se cumple', 'The first true one wins', '第一个成立的获胜'),
          text: tx(
            'Con más de dos caminos se encadenan condiciones. Se prueban en orden: en cuanto una se cumple, las demás ni se miran.',
            'With more than two ways you chain conditions. They are tried in order: as soon as one is true, the rest are not even looked at.',
            '超过两条路时，把条件串起来。按顺序检查，一旦有一个成立，后面的就不再看了。'),
          body: (w) => [let_(w('nota', 'grade'), num(80)), if_(bin(ref(w('nota', 'grade')), '>=', num(90)), [print(str(w('Excelente', 'Excellent', '优秀')))], [if_(bin(ref(w('nota', 'grade')), '>=', num(60)), [print(str(w('Aprobado', 'Passed', '及格')))], [print(str(w('Repite', 'Try again', '重考')))])])],
        },
        {
          kind: 'predict', body: () => [let_('n', num(95)), if_(bin(ref('n'), '>=', num(60)), [print(str('B'))], [if_(bin(ref('n'), '>=', num(90)), [print(str('A'))], [print(str('C'))])])], wrong: ['A', 'B\nA', 'C'],
          why: tx('95 ya cumple la primera condición, así que nunca llega a la segunda. El orden importa.', '95 already meets the first condition, so it never reaches the second. Order matters.', '95 已经满足第一个条件，永远到不了第二个。顺序很重要。'),
        },
        {
          kind: 'choose', ask: tx('En ese programa, ¿cómo logras que 95 sea A?', 'In that program, how do you make 95 an A?', '在那个程序里，怎样让 95 得到 A？'),
          right: tx('Pregunto primero por 90', 'Ask about 90 first', '先判断 90'), wrong: [tx('Agrego otro else al final', 'Add another else at the end', '在最后再加一个 else'), tx('Cambio >= por >', 'Change >= to >', '把 >= 改成 >')],
          why: tx('Lo más exigente va primero.', 'The strictest one goes first.', '最严格的条件放在最前面。'),
        },
        {
          kind: 'code', ask: tx('Semáforo del café: menos de 40 muestra Frío, menos de 70 muestra Tibio, y lo demás Caliente', 'Coffee light: under 40 show Cold, under 70 show Warm, and anything else Hot', '咖啡温度灯：低于 40 显示 冷，低于 70 显示 温，其余显示 热'),
          start: (w) => [let_(w('grados', 'degrees'), num(55)), if_(bin(ref(w('grados', 'degrees')), '<', num(40)), [print(str(w('Frío', 'Cold', '冷')))], [print(str(w('Caliente', 'Hot', '热')))])],
          solution: (w) => [let_(w('grados', 'degrees'), num(55)), if_(bin(ref(w('grados', 'degrees')), '<', num(40)), [print(str(w('Frío', 'Cold', '冷')))], [if_(bin(ref(w('grados', 'degrees')), '<', num(70)), [print(str(w('Tibio', 'Warm', '温')))], [print(str(w('Caliente', 'Hot', '热')))])])],
          inputs: (w) => [{ [w('grados', 'degrees')]: 39 }, { [w('grados', 'degrees')]: 40 }, { [w('grados', 'degrees')]: 70 }], needs: ['if'],
          hint: tx('Agrega una condición en medio: elif en Python, else if en los demás.', 'Add a condition in the middle: elif in Python, else if in the others.', '在中间加一个条件：Python 用 elif，其他语言用 else if。'),
        },
      ],
    },
    {
      id: '1.2-d', kind: 'lesson', title: tx('Y, o, no', 'And, or, not', '与、或、非'),
      steps: [
        {
          kind: 'watch', title: tx('Unir preguntas', 'Joining questions', '把问题连起来'),
          text: tx(
            '«Y» exige que se cumplan las dos condiciones. «O» se conforma con una. «No» le da la vuelta a la respuesta.',
            '“And” demands that both conditions are true. “Or” is happy with one. “Not” flips the answer.',
            '“与”要求两个条件都成立；“或”只要一个成立；“非”把答案反过来。'),
          body: (w) => [let_(w('sol', 'sunny'), bool(true)), let_(w('libre', 'free'), bool(false)), print(bin(ref(w('sol', 'sunny')), 'and', ref(w('libre', 'free')))), print(bin(ref(w('sol', 'sunny')), 'or', ref(w('libre', 'free')))), print(not(ref(w('libre', 'free'))))],
          notes: {
            python: tx('En Python se escriben and, or y not.', 'Python writes them as and, or and not.', '在 Python 里写作 and、or 和 not。'),
            javascript: tx('Se escriben &&, || y !', 'They are written &&, || and !', '写作 &&、|| 和 !'),
            java: tx('Se escriben &&, || y !', 'They are written &&, || and !', '写作 &&、|| 和 !'),
            cpp: tx('Se escriben &&, || y !', 'They are written &&, || and !', '写作 &&、|| 和 !'),
            go: tx('Se escriben &&, || y !', 'They are written &&, || and !', '写作 &&、|| 和 !'),
            rust: tx('Se escriben &&, || y !', 'They are written &&, || and !', '写作 &&、|| 和 !'),
          },
        },
        { kind: 'predict', body: (w) => [let_(age(w), num(70)), if_(bin(bin(ref(age(w)), '<', num(12)), 'or', bin(ref(age(w)), '>=', num(65))), [print(str(w('Descuento', 'Discount', '优惠')))], [print(str(w('Normal', 'Regular', '原价')))])], wrong: [tx('Normal', 'Regular', '原价'), tx('Descuento\nNormal', 'Discount\nRegular', '优惠\n原价')] },
        {
          kind: 'fill', ask: tx('La nota debe estar entre 0 y 10. Completa la condición', 'The grade must be between 0 and 10. Complete the condition', '分数必须在 0 到 10 之间，补全条件'),
          body: (w, hole) => [let_(w('nota', 'grade'), num(12)), print(ref(w('nota', 'grade'))), if_(hole, [print(str(w('Válida', 'Valid', '有效')))], [print(str(w('Fuera de rango', 'Out of range', '超出范围')))])],
          right: (w) => bin(bin(ref(w('nota', 'grade')), '>=', num(0)), 'and', bin(ref(w('nota', 'grade')), '<=', num(10))),
          wrong: (w) => [bin(bin(ref(w('nota', 'grade')), '>=', num(0)), 'or', bin(ref(w('nota', 'grade')), '<=', num(10)))],
          why: tx('Con «o», cualquier número pasaría: todos son mayores que 0 o menores que 10.', 'With “or”, any number would pass: they are all greater than 0 or less than 10.', '用“或”的话任何数字都能通过：它们要么大于 0，要么小于 10。'),
        },
        {
          kind: 'code', ask: tx('Muestra Abre solo si tiene_llave es verdadero y alarma es falso. Si no, muestra Cerrado', 'Show Open only if has_key is true and alarm is false. Otherwise, show Locked', '只有 has_key 为真且 alarm 为假时显示 打开，否则显示 锁住'),
          start: (w) => [let_(w('tiene_llave', 'has_key'), bool(true)), let_(w('alarma', 'alarm'), bool(true)), if_(bin(ref(w('tiene_llave', 'has_key')), 'or', ref(w('alarma', 'alarm'))), [print(str(w('Abre', 'Open', '打开')))], [print(str(w('Cerrado', 'Locked', '锁住')))])],
          solution: (w) => [let_(w('tiene_llave', 'has_key'), bool(true)), let_(w('alarma', 'alarm'), bool(true)), if_(bin(ref(w('tiene_llave', 'has_key')), 'and', not(ref(w('alarma', 'alarm')))), [print(str(w('Abre', 'Open', '打开')))], [print(str(w('Cerrado', 'Locked', '锁住')))])],
          inputs: (w) => [{ [w('alarma', 'alarm')]: false }, { [w('tiene_llave', 'has_key')]: false, [w('alarma', 'alarm')]: false }], needs: ['if'],
          hint: tx('Hacen falta dos cambios: que se cumplan ambas, y que alarma se lea al revés.', 'Two changes are needed: both must be true, and alarm must be read the other way round.', '需要两处修改：两个条件都要成立，并且 alarm 要取反。'),
        },
      ],
    },
    {
      id: '1.2-lab', kind: 'lab', title: tx('La taquilla del cine', 'The cinema ticket office', '电影院售票处'),
      steps: [
        {
          kind: 'code', ask: tx('Los menores de 5 años pagan 0. Los demás pagan 10. Muestra solo el precio', 'Children under 5 pay 0. Everyone else pays 10. Show only the price', '5 岁以下付 0，其他人付 10。只显示价格'),
          start: (w) => [let_(age(w), num(8)), print(num(10)), print(ref(age(w)))],
          solution: (w) => [let_(age(w), num(8)), if_(bin(ref(age(w)), '<', num(5)), [print(num(0))], [print(num(10))])],
          inputs: (w) => [{ [age(w)]: 4 }, { [age(w)]: 5 }], needs: ['if'],
          hint: tx('Borra las dos líneas que muestran y escribe un if con su else.', 'Delete the two lines that show things and write an if with its else.', '删掉两行显示语句，写一个带 else 的 if。'),
        },
        {
          kind: 'code', ask: tx('Agrega la tarifa infantil: de 5 a 11 años pagan 6', 'Add the child fare: ages 5 to 11 pay 6', '加上儿童票：5 到 11 岁付 6'),
          start: (w) => [let_(age(w), num(8)), if_(bin(ref(age(w)), '<', num(5)), [print(num(0))], [print(num(10))])], solution: ticket,
          inputs: (w) => [{ [age(w)]: 3 }, { [age(w)]: 11 }, { [age(w)]: 12 }], needs: ['if'],
          hint: tx('Si ya sabes que no es menor de 5, basta con preguntar si es menor de 12.', 'If you already know they are not under 5, asking whether they are under 12 is enough.', '既然已经知道不小于 5 岁，只需再问是否小于 12 岁。'),
        },
        {
          kind: 'code', ask: tx('Si es socio y es martes, réstale 3 al precio antes de mostrarlo', 'If they are a member and it is Tuesday, take 3 off the price before showing it', '如果是会员并且是星期二，显示之前把价格减 3'),
          start: (w) => [let_(w('precio', 'price'), num(10), true), let_(w('socio', 'member'), bool(true)), let_(w('martes', 'tuesday'), bool(true)), print(ref(w('socio', 'member')), ref(w('martes', 'tuesday'))), print(ref(w('precio', 'price')))],
          solution: (w) => [let_(w('precio', 'price'), num(10), true), let_(w('socio', 'member'), bool(true)), let_(w('martes', 'tuesday'), bool(true)), print(ref(w('socio', 'member')), ref(w('martes', 'tuesday'))), if_(bin(ref(w('socio', 'member')), 'and', ref(w('martes', 'tuesday'))), [set(w('precio', 'price'), bin(ref(w('precio', 'price')), '-', num(3)))]), print(ref(w('precio', 'price')))],
          inputs: (w) => [{ [w('martes', 'tuesday')]: false }, { [w('socio', 'member')]: false }], needs: ['if'],
          hint: tx('Es un if sin else, y va justo antes de mostrar el precio.', 'It is an if without an else, right before showing the price.', '这是一个没有 else 的 if，放在显示价格之前。'),
        },
      ],
    },
    {
      id: '1.2-desk', kind: 'desk', title: tx('Las reglas del domicilio', 'The delivery rules', '外卖规则'),
      steps: [
        {
          kind: 'choose', ask: tx('Análisis: «El envío es gratis desde 50». ¿Qué le preguntarías al cliente?', 'Analysis: “Delivery is free from 50”. What would you ask the client?', '分析：“满 50 免运费”。你会问客户什么？'),
          right: tx('¿Exactamente 50 también es gratis?', 'Is exactly 50 free too?', '刚好 50 也免费吗？'), wrong: [tx('¿De qué color va el botón?', 'What colour is the button?', '按钮是什么颜色？'), tx('¿Cuántos pedidos hacen sus clientes cada mes?', 'How many orders do your customers place each month?', '您的顾客每个月下多少订单？'), tx('¿En qué lenguaje de programación lo quiere?', 'Which programming language do you want it in?', '您想用哪种编程语言？')],
          why: tx('Los errores viven en los bordes. Aclararlo antes cuesta una pregunta; después cuesta un cliente molesto.', 'Bugs live at the edges. Clearing it up beforehand costs a question; afterwards it costs an angry client.', '错误藏在边界上。事先弄清只需一个问题，事后却要面对生气的客户。'),
        },
        {
          kind: 'sort', ask: tx('Diseño: gratis desde 50, o si es socio. ¿Quién paga envío?', 'Design: free from 50, or for members. Who pays for delivery?', '设计：满 50 或会员免运费。谁需要付运费？'),
          buckets: [tx('Gratis', 'Free', '免费'), tx('Paga', 'Pays', '付费')],
          items: [[tx('Compra 60, no es socio', 'Spends 60, not a member', '消费 60，非会员'), 0], [tx('Compra 49, no es socio', 'Spends 49, not a member', '消费 49，非会员'), 1], [tx('Compra 10, es socio', 'Spends 10, member', '消费 10，会员'), 0], [tx('Compra 50, no es socio', 'Spends 50, not a member', '消费 50，非会员'), 0]],
          why: tx('Acabas de hacer una tabla de decisión. Con ella se revisan las reglas antes de escribir una sola línea.', 'You have just made a decision table. It lets you check the rules before writing a single line.', '你刚刚做了一张决策表。写代码之前就能用它检查规则。'),
        },
        {
          kind: 'choose', ask: tx('Decisión: mañana habrá 20 ciudades con reglas distintas. ¿Qué haces?', 'Decision: tomorrow there will be 20 cities with different rules. What do you do?', '决定：明天会有 20 个城市，规则各不相同。你怎么做？'),
          right: tx('Guardar las reglas como datos y tener una sola condición que las lea', 'Keep the rules as data and have a single condition that reads them', '把规则存成数据，只用一个条件去读取'), wrong: [tx('Escribir 20 if seguidos', 'Write 20 ifs in a row', '连着写 20 个 if'), tx('Hacer una copia del programa para cada ciudad y cambiar sus números', 'Make a copy of the program for each city and change its numbers', '为每个城市复制一份程序，再修改其中的数字'), tx('Poner las 20 reglas dentro de una sola condición muy larga con «o»', 'Put the 20 rules inside one very long condition joined with "or"', '把 20 条规则用“或”连成一个很长的条件')],
          why: tx('Cuando las reglas cambian más rápido que el código, conviene sacarlas del código. Lo verás en Listas y diccionarios.', 'When rules change faster than code, take them out of the code. You will see how in Lists and dictionaries.', '当规则比代码变得更快时，就把规则移出代码。在“列表和字典”里会学到。'),
        },
      ],
    },
    {
      id: '1.2-boss', kind: 'boss', title: tx('Evaluación de la sección', 'Section evaluation', '本节测评'),
      steps: [
        { kind: 'predict', body: () => [let_('n', num(18)), if_(bin(ref('n'), '>', num(18)), [print(str('A'))], [print(str('B'))])], wrong: ['A', 'A\nB'] },
        { kind: 'predict', body: () => [let_('a', num(4), true), if_(bin(ref('a'), '<', num(5)), [set('a', bin(ref('a'), '+', num(10)))]), if_(bin(ref('a'), '>', num(12)), [set('a', bin(ref('a'), '*', num(2)))]), print(ref('a'))], wrong: ['14', '4', '8'], why: tx('Son dos if separados: el segundo ve el valor que dejó el primero.', 'They are two separate ifs: the second sees the value left by the first.', '这是两个独立的 if：第二个看到的是第一个留下的值。') },
        {
          kind: 'fill', ask: tx('Debe mostrar Fin de semana', 'It must show Weekend', '应该显示 周末'),
          body: (w, hole) => [let_(w('dia', 'day'), num(7)), print(ref(w('dia', 'day'))), if_(hole, [print(str(w('Fin de semana', 'Weekend', '周末')))], [print(str(w('Trabajo', 'Work', '上班')))])],
          right: (w) => bin(bin(ref(w('dia', 'day')), '==', num(6)), 'or', bin(ref(w('dia', 'day')), '==', num(7))),
          wrong: (w) => [bin(bin(ref(w('dia', 'day')), '==', num(6)), 'and', bin(ref(w('dia', 'day')), '==', num(7))), bin(ref(w('dia', 'day')), '<', num(6))],
        },
        {
          kind: 'code', ask: tx('Remátalo: muestra el mayor entre a y b. Si son iguales, muestra Empate', 'Finish it off: show the larger of a and b. If they are equal, show Tie', '最后一击：显示 a 和 b 中较大的一个。相等时显示 平局'),
          start: () => [let_('a', num(8)), let_('b', num(8)), if_(bin(ref('a'), '>', ref('b')), [print(ref('a'))], [print(ref('b'))])],
          solution: (w) => [let_('a', num(8)), let_('b', num(8)), if_(bin(ref('a'), '>', ref('b')), [print(ref('a'))], [if_(bin(ref('b'), '>', ref('a')), [print(ref('b'))], [print(str(w('Empate', 'Tie', '平局')))])])],
          inputs: () => [{ a: 3 }, { a: 20 }], needs: ['if'],
          hint: tx('Hay tres casos: gana a, gana b o empatan.', 'There are three cases: a wins, b wins, or a tie.', '有三种情况：a 大、b 大，或者平局。'),
        },
      ],
    },
  ],
  exam: [
    { lesson: 0, make: (r) => { const n = r(5, 40); return { kind: 'predict', body: () => [let_('n', num(n)), print(bin(ref('n'), '<', num(n)), bin(ref('n'), '<=', num(n)))], wrong: ['true true', 'true false', 'false false'] } } },
    { lesson: 0, make: () => ({ kind: 'choose', ask: tx('¿Qué significa «diferente de»?', 'Which one means “different from”?', '哪个表示“不等于”？'), right: tx('!=', '!=', '!='), wrong: [tx('=', '=', '='), tx('<=', '<=', '<='), tx('==', '==', '==')] }) },
    { lesson: 1, make: (r) => { const n = r(1, 30); return { kind: 'predict', body: (w) => [let_('n', num(n)), if_(bin(ref('n'), '>=', num(15)), [print(str(w('alto', 'high', '高')))], [print(str(w('bajo', 'low', '低')))])], wrong: [n >= 15 ? tx('bajo', 'low', '低') : tx('alto', 'high', '高'), tx('alto\nbajo', 'high\nlow', '高\n低')] } } },
    { lesson: 1, make: (r) => { const n = r(2, 9); return { kind: 'predict', body: () => [let_('n', num(n), true), if_(bin(ref('n'), '>', num(1)), [set('n', bin(ref('n'), '-', num(1)))]), print(ref('n'))], wrong: [String(n), String(n + 1), '0'] } } },
    { lesson: 1, make: () => ({ kind: 'choose', ask: tx('Si la condición es falsa y no hay else, ¿qué pasa?', 'If the condition is false and there is no else, what happens?', '条件为假又没有 else，会发生什么？'), right: tx('Se salta el bloque y el programa sigue', 'The block is skipped and the program goes on', '跳过代码块，程序继续'), wrong: [tx('El programa se detiene', 'The program stops', '程序停止'), tx('El bloque se ejecuta igual', 'The block runs anyway', '代码块照样执行')] }) },
    { lesson: 2, make: (r) => { const n = r(61, 99); return { kind: 'predict', body: () => [let_('n', num(n)), if_(bin(ref('n'), '>', num(20)), [print(str('A'))], [if_(bin(ref('n'), '>', num(60)), [print(str('B'))], [print(str('C'))])])], wrong: ['B', 'A\nB', 'C'] } } },
    { lesson: 2, make: (r) => { const n = [10, 45, 75][r(0, 2)]; const all = ['A', 'B', 'C']; const right = n < 30 ? 'A' : n < 60 ? 'B' : 'C'; return { kind: 'predict', body: () => [let_('n', num(n)), if_(bin(ref('n'), '<', num(30)), [print(str('A'))], [if_(bin(ref('n'), '<', num(60)), [print(str('B'))], [print(str('C'))])])], wrong: all.filter((x) => x !== right) } } },
    { lesson: 2, make: () => ({ kind: 'choose', ask: tx('En una cadena de condiciones, ¿cuántos bloques se ejecutan como máximo?', 'In a chain of conditions, how many blocks run at most?', '在一串条件里，最多执行几个代码块？'), right: tx('Uno', 'One', '一个'), wrong: [tx('Todos los que se cumplan', 'All the true ones', '所有成立的'), tx('Dos', 'Two', '两个')] }) },
    { lesson: 3, make: (r) => { const a = r(0, 1) === 1, b = r(0, 1) === 1; const right = `${a && b} ${a || b}`; return { kind: 'predict', body: () => [let_('a', bool(a)), let_('b', bool(b)), print(bin(ref('a'), 'and', ref('b')), bin(ref('a'), 'or', ref('b')))], wrong: ['true true', 'false true', 'false false', 'true false'].filter((x) => x !== right) } } },
    { lesson: 3, make: (r) => { const n = r(1, 30); return { kind: 'predict', body: (w) => [let_('n', num(n)), if_(bin(bin(ref('n'), '>', num(10)), 'and', bin(ref('n'), '<', num(20))), [print(str(w('dentro', 'inside', '里面')))], [print(str(w('fuera', 'outside', '外面')))])], wrong: [n > 10 && n < 20 ? tx('fuera', 'outside', '外面') : tx('dentro', 'inside', '里面'), tx('dentro\nfuera', 'inside\noutside', '里面\n外面')] } } },
    { lesson: 3, make: () => ({ kind: 'choose', ask: tx('Quieres aceptar edades fuera de 12 a 65. ¿Cuál unión usas?', 'You want to accept ages outside 12 to 65. Which joint do you use?', '要接受 12 到 65 岁之外的年龄，用哪种连接？'), right: tx('Menor de 12 o mayor de 65', 'Under 12 or over 65', '小于 12 或大于 65'), wrong: [tx('Menor de 12 y mayor de 65', 'Under 12 and over 65', '小于 12 且大于 65'), tx('No menor de 12', 'Not under 12', '不小于 12')] }) },
  ],
  examCode: [
    {
      kind: 'code', ask: tx('Si stock es 0 muestra Agotado; si es menor de 5 muestra Últimos; si no, Disponible', 'If stock is 0 show Sold out; if under 5 show Last ones; otherwise Available', '如果 stock 为 0 显示 售罄；小于 5 显示 最后几件；否则显示 有货'),
      start: (w) => [let_('stock', num(3)), if_(bin(ref('stock'), '==', num(0)), [print(str(w('Agotado', 'Sold out', '售罄')))])],
      solution: (w) => [let_('stock', num(3)), if_(bin(ref('stock'), '==', num(0)), [print(str(w('Agotado', 'Sold out', '售罄')))], [if_(bin(ref('stock'), '<', num(5)), [print(str(w('Últimos', 'Last ones', '最后几件')))], [print(str(w('Disponible', 'Available', '有货')))])])],
      inputs: () => [{ stock: 0 }, { stock: 5 }, { stock: 40 }], needs: ['if'], hint: tx('', '', ''),
    },
  ],
}
