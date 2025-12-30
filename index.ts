import fs from 'node:fs'
import { Command, Option } from '@commander-js/extra-typings'
import { codegen } from './frontend/c/codegen.ts'
import { parser } from './frontend/c/parser.ts'
import { processor } from './frontend/c/processor.ts'
import { tokenizer } from './frontend/c/tokenizer.ts'
import { printIntermediateFunction } from './intermediate/print.ts'
import { codegen as codegenAarch64 } from './backend/aarch64/codegen.ts'
import { optimize } from './intermediate/optimize.ts'
import type { IntermediateFunction } from './intermediate/types.ts'

const program = new Command()
  .name('mini-llvm')
  .description('A minimal LLVM-like compiler')
  .argument('<source-file>', 'source file to compile')
  .argument('<target-file>', 'output file')
  .addOption(
    new Option('-s, --source <language>', 'source language')
      .choices(['c'] as const)
      .makeOptionMandatory()
  )
  .addOption(
    new Option('-t, --target <arch>', 'target architecture')
      .choices(['aarch64'] as const)
      .makeOptionMandatory()
  )
  .parse()

const [sourceFile, targetFile] = program.args
const options = program.opts()

const code = fs.readFileSync(sourceFile, 'utf8')

let ir: IntermediateFunction[]
if (options.source === 'c') {
  const tokens = tokenizer(code)
  const ast = parser(tokens)
  ir = codegen(processor(ast.body))
} else {
  throw new Error(`Unsupported source language: ${options.source}`)
}

for (const func of ir) {
  console.log(printIntermediateFunction(func))
}

const optimizedIr = optimize(ir)
for (const func of optimizedIr) {
  console.log(printIntermediateFunction(func))
}

let asm: string
if (options.target === 'aarch64') {
  asm = codegenAarch64(optimizedIr)
} else {
  throw new Error(`Unsupported target architecture: ${options.target}`)
}

console.log(asm)
fs.writeFileSync(targetFile, asm)
