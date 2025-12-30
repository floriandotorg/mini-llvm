import type { IntermediateFunction, IntermediateInstruction, IntermediateValue } from "./types.ts"

const formatValue = (value: IntermediateValue): string => {
  switch (value.type) {
    case 'Immediate':
      return `${value.value}`
    case 'Register':
      return `%${value.no}`
    case 'Dereferenced':
      return `ptr %${value.registerNo}`
  }
}

const formatInstruction = (instr: IntermediateInstruction): string => {
  switch (instr.type) {
    case 'Alloca':
      return `%${instr.target.no} = alloca ${instr.dataType}`
    case 'Load':
      return `%${instr.target.no} = load ${instr.dataType}, ${formatValue(instr.value)}`
    case 'Store':
      return `store ${instr.dataType} ${formatValue(instr.value)}, ${formatValue(instr.target)}`
    case 'Return':
      return `ret ${instr.value.dataType} ${formatValue(instr.value)}`
    case 'Add':
      return `${formatValue(instr.target)} = add ${instr.dataType} ${formatValue(instr.left)}, ${formatValue(instr.right)}`
    case 'Sub':
      return `${formatValue(instr.target)} = sub ${instr.dataType} ${formatValue(instr.left)}, ${formatValue(instr.right)}`
    case 'Mul':
      return `${formatValue(instr.target)} = mul ${instr.dataType} ${formatValue(instr.left)}, ${formatValue(instr.right)}`
    case 'Div':
      return `${formatValue(instr.target)} = div ${instr.dataType} ${formatValue(instr.left)}, ${formatValue(instr.right)}`
    case 'Mod':
      return `${formatValue(instr.target)} = mod ${instr.dataType} ${formatValue(instr.left)}, ${formatValue(instr.right)}`
  }
}

export const printIntermediateFunction = (func: IntermediateFunction) => {
  const params = func.params.map((p) => `${p.dataType} %${p.no}`).join(', ')
  console.log(`define ${func.dataType} @${func.name}(${params}) {`)
  for (const instr of func.body) {
    console.log(`  ${formatInstruction(instr)}`)
  }
  console.log(`}`)
}
