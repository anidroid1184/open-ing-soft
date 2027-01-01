import { bin, bool, call, do_, each, empty, fn, for_, idx, if_, len, let_, num, nums, print, pop, push, put, ref, return_, set, str, strs, while_, type Stmt } from '../src/lang/ast.ts'

const r = ref
/** Programs that use every piece of the language. */
export const PROGRAMS: Record<string, Stmt[]> = {
  loops: [let_('n', num(3), true), while_(bin(r('n'), '>', num(0)), print(r('n')), set('n', bin(r('n'), '-', num(1)))), for_('i', num(1), num(4), print(str('i'), r('i'))), for_('k', num(0), bin(num(1), '+', num(2)), print(r('k')))],
  lists: [let_('xs', nums(4, 8, 15), true), push('xs', num(16)), put('xs', num(0), num(5)), print(len(r('xs')), idx(r('xs'), num(0))), let_('i', num(1)), print(idx(r('xs'), r('i')), idx(r('xs'), bin(r('i'), '+', num(1)))),
    for_('j', num(0), len(r('xs')), print(r('j'), idx(r('xs'), r('j')))), each('x', r('xs'), if_(bin(r('x'), '>', num(7)), [print(r('x'))])), pop('xs'), print(len(r('xs'))),
    let_('out', empty('int'), true), each('x', r('xs'), push('out', bin(r('x'), '*', num(2)))), print(idx(r('out'), bin(len(r('out')), '-', num(1)))), each('w', strs('a', 'b'), print(r('w')))],
  functions: [fn('twice', [['n', 'int']], 'int', return_(bin(r('n'), '*', num(2)))), fn('hello', [['name', 'str']], undefined, print(str('Hi'), r('name'))),
    fn('biggest', [['xs', '[int]']], 'int', let_('best', idx(r('xs'), num(0)), true), each('x', r('xs'), if_(bin(r('x'), '>', r('best')), [set('best', r('x'))])), return_(r('best'))),
    fn('isEven', [['n', 'int']], 'bool', return_(bin(bin(r('n'), '%', num(2)), '==', num(0)))), fn('label', [['n', 'int']], 'str', if_(call('isEven', r('n')), [return_(str('even'))]), return_(str('odd'))),
    fn('fact', [['n', 'int']], 'int', if_(bin(r('n'), '<=', num(1)), [return_(num(1))]), return_(bin(r('n'), '*', call('fact', bin(r('n'), '-', num(1)))))),
    fn('again', [['xs', '[int]']], 'int', return_(bin(call('biggest', r('xs')), '+', len(r('xs'))))), fn('evens', [['xs', '[int]']], '[int]', let_('out', empty('int'), true), each('x', r('xs'), if_(call('isEven', r('x')), [push('out', r('x'))])), return_(r('out'))),
    fn('search', [['xs', '[int]'], ['want', 'int']], 'int', let_('lo', num(0), true), let_('hi', bin(len(r('xs')), '-', num(1)), true), while_(bin(r('lo'), '<=', r('hi')), let_('mid', bin(bin(r('lo'), '+', r('hi')), 'div', num(2))), if_(bin(idx(r('xs'), r('mid')), '==', r('want')), [return_(r('mid'))]), if_(bin(idx(r('xs'), r('mid')), '<', r('want')), [set('lo', bin(r('mid'), '+', num(1)))], [set('hi', bin(r('mid'), '-', num(1)))])), return_(num(-1))),
    print(call('twice', num(21))), do_(call('hello', str('Ana'))), let_('xs', nums(3, 9, 2)), print(call('biggest', r('xs')), call('again', r('xs'))), print(call('label', num(7)), call('isEven', num(4))), print(call('fact', num(5))), let_('e', call('evens', r('xs'))), print(len(r('e'))), print(call('search', nums(1, 3, 5, 7), num(5)))],
  texts: [fn('tool', [['q', 'str']], 'str', if_(bin(r('q'), '==', str('weather')), [return_(str('api'))]), return_(str('none'))), let_('q', str('weather')), print(call('tool', r('q'))), print(call('tool', str('x'))), let_('ok', bool(true)), if_(bin(r('q'), '!=', str('a')), [print(r('ok'))]), let_('avg', num(2.5), true), set('avg', bin(r('avg'), '*', num(1.5))), print(r('avg'))],
}
