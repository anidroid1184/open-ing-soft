# Expense tracker

Solved example of the level 1 project. It is also used to test the automatic grading on every change.

## Install

You only need Python 3. It uses no libraries.

## Usage

The program reads one command per line:

```bash
printf 'add food 12000\nadd bus 3000\ntotal\ntop\n' | bash run.sh
```

It answers `ok`, `ok`, `15000` and `food`. If it does not understand a command, it answers `error`.
