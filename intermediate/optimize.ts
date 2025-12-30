import type { IntermediateFunction, IntermediateInstruction } from "./types.ts"

export const optimize = (ir: IntermediateFunction[]): IntermediateFunction[] => {
  for (const func of ir) {
    const optimizeBody = () => {
      for (let n = 0; n < func.body.length; ++n) {
        const instr = func.body[n]
        if (instr == null) {
          continue
        }
        if ((instr.type === 'Add' || instr.type === 'Sub' || instr.type === 'Mul' || instr.type === 'Div' || instr.type === 'Mod') && instr.left.type === 'Immediate' && instr.right.type === 'Immediate') {
          const value = (() => { switch (instr.type) {
            case 'Add':
              return instr.left.value + instr.right.value
            case 'Sub':
              return instr.left.value - instr.right.value
            case 'Mul':
              return instr.left.value * instr.right.value
            case 'Div':
              return instr.left.value % instr.right.value
            case 'Mod':
              return instr.left.value % instr.right.value
          }})()

          for (let m = 0; m < func.body.length; ++m) {
            const instr2 = func.body[m]
            if (instr2 == null) {
              continue
            }
            if (instr2.type === 'Store' && instr2.value.type === 'Register' && instr2.value.no === instr.target.no) {
              func.body[m] = {
                ...instr2,
                value: { type: 'Immediate', value: value, dataType: instr2.dataType },
              }
            }
            if ((instr2.type === 'Add' || instr2.type === 'Sub' || instr2.type === 'Mul' || instr2.type === 'Div' || instr2.type === 'Mod') && instr2.left.type === 'Register' && instr2.left.no === instr.target.no) {
              func.body[m] = {
                ...instr2,
                left: { type: 'Immediate', value: value, dataType: instr2.dataType },
              }
            }
            if ((instr2.type === 'Add' || instr2.type === 'Sub' || instr2.type === 'Mul' || instr2.type === 'Div' || instr2.type === 'Mod') && instr2.right.type === 'Register' && instr2.right.no === instr.target.no) {
              func.body[m] = {
                ...instr2,
                right: { type: 'Immediate', value: value, dataType: instr2.dataType },
              }
            }
            if (instr2.type === 'Return' && instr2.value.type === 'Register' && instr2.value.no === instr.target.no) {
              func.body[m] = {
                ...instr2,
                value: { type: 'Immediate', value: value, dataType: instr.dataType },
              }
            }
          }
          func.body[n] = null as unknown as IntermediateInstruction
        }
      }
      func.body = func.body.filter(instr => instr !== null)
    }
    let oldBody: IntermediateInstruction[]
    do {
      oldBody = structuredClone(func.body)
      optimizeBody()
    } while (JSON.stringify(func.body) !== JSON.stringify(oldBody))
  }
  return ir
}
