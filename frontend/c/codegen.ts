import type { IntermediateDataType, IntermediateDereferenced, IntermediateFunction, IntermediateImmediate, IntermediateInstruction, IntermediateRegister } from '../../intermediate/types.ts'
import type { DataType, FunctionParameter, HighLevelNode, StatementNode } from './processor.ts'

const DataTypeToIntermediateDataType: {
  [key in DataType]: IntermediateDataType
} = {
  int: 'i32',
  void: 'i32',
  char: 'i32',
  short: 'i32',
  long: 'i32',
  float: 'i32',
  double: 'i32',
  signed: 'i32',
  unsigned: 'i32',
}

export const codegenFunction = (params: FunctionParameter[], nodes: HighLevelNode[]): IntermediateInstruction[] => {
  const result: IntermediateInstruction[] = []
  const symbolTable = new Map<string, IntermediateDereferenced>()
  let currentNo = -1
  for (const param of params) {
    const outputRegister = {
      type: 'Register' as const,
      no: ++currentNo,
      dataType: DataTypeToIntermediateDataType[param.dataType],
    }
    result.push({
      type: 'Alloca',
      dataType: DataTypeToIntermediateDataType[param.dataType],
      target: outputRegister,
    })
    symbolTable.set(param.name, {
      type: 'Dereferenced',
      registerNo: outputRegister.no,
      dataType: DataTypeToIntermediateDataType[param.dataType],
    })
  }
  const statementToInstructions = (statements: StatementNode): {
    instructions: IntermediateInstruction[]
    outputVariable: IntermediateRegister | IntermediateImmediate
  } => {
    const result: IntermediateInstruction[] = []

    let outputVariable: IntermediateRegister | IntermediateImmediate | null = null

    if (statements.type === 'NumberLiteral') {
      outputVariable = {
        type: 'Immediate',
        value: statements.value,
        dataType: DataTypeToIntermediateDataType[statements.dataType],
      }
    } else if (statements.type === 'Variable') {
      const variable = symbolTable.get(statements.name)
      if (variable == null) {
        throw new Error(`Variable ${statements.name} not found`)
      }
      const outputRegister = {
        type: 'Register' as const,
        no: ++currentNo,
        dataType: variable.dataType,
      }
      result.push({
        type: 'Load',
        dataType: variable.dataType,
        target: outputRegister,
        value: variable,
      })
      outputVariable = outputRegister
    } else if (statements.type === 'BinaryOperation') {
      const left = statementToInstructions(statements.left)
      const right = statementToInstructions(statements.right)
      result.push(...left.instructions)
      result.push(...right.instructions)
      const outputRegister = {
        type: 'Register' as const,
        no: ++currentNo,
        dataType: left.outputVariable.dataType,
      }
      switch (statements.operator) {
        case 'Add':
        case 'Sub':
        case 'Mul':
        case 'Div':
        case 'Mod':
          result.push({
            type: statements.operator,
            dataType: left.outputVariable.dataType,
            left: left.outputVariable,
            right: right.outputVariable,
            target: outputRegister
          })
          break
        default:
          throw new Error(`Unexpected binary operator: ${statements.operator}`)
      }
      outputVariable = outputRegister
    }

    if (outputVariable == null) {
      throw new Error(`Output variable is null`)
    }

    return { instructions: result, outputVariable }
  }
  for (const node of nodes) {
    if (node.type === 'VariableDeclaration') {
      if (symbolTable.has(node.name)) {
        throw new Error(`Variable ${node.name} already declared`)
      }
      const outputRegister = {
        type: 'Register' as const,
        no: ++currentNo,
        dataType: DataTypeToIntermediateDataType[node.dataType],
      }
      result.push({
        type: 'Alloca',
        dataType: DataTypeToIntermediateDataType[node.dataType],
        target: outputRegister,
      })
      symbolTable.set(node.name, {
        type: 'Dereferenced',
        registerNo: outputRegister.no,
        dataType: DataTypeToIntermediateDataType[node.dataType],
      })
      const { instructions, outputVariable } = statementToInstructions(node.statement)
      result.push(...instructions)
      result.push({
        type: 'Store',
        dataType: DataTypeToIntermediateDataType[node.dataType],
        target: {
          type: 'Dereferenced',
          registerNo: outputRegister.no,
          dataType: DataTypeToIntermediateDataType[node.dataType],
        },
        value: outputVariable,
      })
    } else if (node.type === 'Return') {
      const { instructions, outputVariable } = statementToInstructions(node.statement)
      if (outputVariable.type !== 'Register') {
        throw new Error(`Output variable is not a register`)
      }
      result.push(...instructions)
      result.push({
        type: 'Return',
        value: {
          type: 'Register',
          no: outputVariable.no,
          dataType: outputVariable.dataType,
        },
      })
    }
  }
  return result
}

export const codegen = (ast: HighLevelNode[]): IntermediateFunction[] => {
  const result: IntermediateFunction[] = []

  for (const node of ast) {
    if (node.type !== 'Function') {
      throw new Error(`Unexpected node: ${node.type}, expected function`)
    }

    result.push({
      name: node.name,
      dataType: DataTypeToIntermediateDataType[node.dataType],
      params: node.params.map((param, n) => ({
        type: 'Register' as const,
        no: n,
        dataType: DataTypeToIntermediateDataType[param.dataType],
      })),
      body: codegenFunction(node.params, node.body),
    })
  }

  return result
}
