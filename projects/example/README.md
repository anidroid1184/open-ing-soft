# Control de gastos

Ejemplo resuelto del proyecto del nivel 1. También sirve para probar la evaluación automática en cada cambio.

## Instalar

Solo necesitas Python 3. No usa bibliotecas.

## Uso

El programa lee una orden por línea:

```bash
printf 'add food 12000\nadd bus 3000\ntotal\ntop\n' | bash run.sh
```

Responde `ok`, `ok`, `15000` y `food`. Si una orden no se entiende, responde `error`.
