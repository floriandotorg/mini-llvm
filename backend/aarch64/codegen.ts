import type { IntermediateFunction, IntermediateValue } from "../../intermediate/types.ts";

const formatValue = (value: IntermediateValue): string => {
  switch (value.type) {
    case 'Register':
      return `x${value.no}`
    case 'Immediate':
      return `#${value.value}`
    case 'Dereferenced':
      return `[x${value.registerNo}]`
  }
}

export const codegen = (ir: IntermediateFunction[]) => {
  const result: string[] = []
  result.push(`.global _main`)
  result.push(`.p2align 2`)
  for (const func of ir) {
    result.push(`_${func.name}:`)
    for (const instr of func.body) {
      switch (instr.type) {
        case 'Alloca':
          result.push(`  sub sp, sp, #16`)
          result.push(`  add x${instr.target.no}, sp, #0`)
          break
        case 'Load':
          result.push(`  ldr x${instr.target.no}, [x${instr.value.registerNo}]`)
          break
        case 'Store':
          if (instr.value.type === 'Register') {
            result.push(`  str x${instr.value.no}, [x${instr.target.registerNo}]`)
          } else {
            result.push(`  mov x15, #${instr.value.value}`)
            result.push(`  str x15, [x${instr.target.registerNo}]`)
          }
          break
        case 'Add':
          if (instr.left.type === 'Immediate') {
            const x = instr.right
            instr.right = instr.left
            instr.left = x
          }
          result.push(`  add x${instr.target.no}, ${formatValue(instr.left)}, ${formatValue(instr.right)}`)
          break
        case 'Sub':
          result.push(`  sub x${instr.target.no}, ${formatValue(instr.left)}, ${formatValue(instr.right)}`)
          break
        case 'Mul':
          if (instr.left.type === 'Immediate') {
            result.push(`  mov x15, #${instr.left.value}`)
            instr.left = { type: 'Register', no: 15, dataType: instr.left.dataType }
          }
          if (instr.right.type === 'Immediate') {
            result.push(`  mov x16, #${instr.right.value}`)
            instr.right = { type: 'Register', no: 16, dataType: instr.right.dataType }
          }
          result.push(`  mul x${instr.target.no}, ${formatValue(instr.left)}, ${formatValue(instr.right)}`)
          break
        case 'Div':
          result.push(`  div x${instr.target.no}, ${formatValue(instr.left)}, ${formatValue(instr.right)}`)
          break
        case 'Return':
          result.push(`  mov x0, ${formatValue(instr.value)}`)
          result.push(`  add sp, sp, #16`)
          result.push(`  ret`)
          break
      }
    }
  }
  return result.join('\n')
}
