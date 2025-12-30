import type { Node } from './parser.ts'

const DATA_TYPES = ['int', 'void', 'char', 'short', 'long', 'float', 'double', 'signed', 'unsigned'] as const
export type DataType = (typeof DATA_TYPES)[number]

const RESERVED_WOrDS = [
  'auto',
  'else',
  'long',
  'switch',
  'break',
  'enum',
  'register',
  'typedef',
  'case',
  'extern',
  'return',
  'union',
  'char',
  'float',
  'short',
  'unsigned',
  'const',
  'for',
  'signed',
  'void',
  'continue',
  'goto',
  'sizeof',
  'volatile',
  'default',
  'if',
  'static',
  'while',
  'do',
  'int',
  'struct',
  '_Packed',
  'double',
]

export type FunctionParameter = {
  dataType: DataType
  name: string
}

type BinaryOperator = 'Add' | 'Sub' | 'Mul' | 'Div' | 'Mod' | 'And' | 'Or' | 'XOr' | 'Shl' | 'Shr' | 'Rol' | 'ROr' | 'Gt' | 'LT' | 'Gte' | 'Ltr' | 'Eq' | 'Neq' | 'LAnd' | 'LOr'

export type StatementNode =
  | {
      type: 'Variable'
      name: string
    }
  | {
      type: 'BinaryOperation'
      left: StatementNode
      right: StatementNode
      operator: BinaryOperator
    }
  | {
      type: 'UnaryOperation'
      operand: StatementNode
      operator: 'Not' | 'Neg' | 'Inc' | 'Dec'
  }
  | {
      type: 'TernaryOperation'
      condition: StatementNode
      true: StatementNode
      false: StatementNode
    }
  | {
      type: 'NumberLiteral'
      value: number
      dataType: DataType
    }

export type HighLevelNode =
  | {
      type: 'Program'
      body: HighLevelNode[]
    }
  | {
      type: 'Function'
      name: string
      dataType: DataType
      params: FunctionParameter[]
      body: HighLevelNode[]
    }
  | {
      type: 'Return'
      statement: StatementNode
    }
  | {
      type: 'VariableDeclaration'
      name: string
      dataType: DataType
      statement: StatementNode
    }

export const parseParameters = (params: Node[]): FunctionParameter[] => {
  const parameters: FunctionParameter[] = []

  let currentParamType: DataType | null = null
  for (let n = 0; n < params.length; ++n) {
    const param = params[n]
    if (param.type !== 'Word') {
      throw new Error(`Unexpected parameter: ${param.type}`)
    }

    if (currentParamType != null) {
      if (RESERVED_WOrDS.includes(param.value)) {
        throw new Error(`Parameter name cannot be a reserved word: ${param.value}`)
      }

      parameters.push({
        dataType: currentParamType,
        name: param.value,
      })
      currentParamType = null
      continue
    }

    if (!DATA_TYPES.includes(param.value as DataType)) {
      throw new Error(`Unexpected parameter type: ${param.value}`)
    }

    currentParamType = param.value as DataType
  }
  return parameters
}

const PRECEDENCE: Record<string, number> = {
  LOr: 1,
  LAnd: 2,
  Or: 3,
  XOr: 4,
  And: 5,
  Eq: 6, Neq: 6,
  Gt: 7, LT: 7, Gte: 7, Ltr: 7,
  Shl: 8, Shr: 8,
  Add: 9, Sub: 9,
  Mul: 10, Div: 10, Mod: 10,
}

const getOperator = (node: Node): BinaryOperator | null => {
  switch (node.type) {
    case 'Plus': return 'Add'
    case 'Minus': return 'Sub'
    case 'Pointer': return 'Mul'
    case 'ForwardSlash': return 'Div'
    case 'And': return 'And'
    case 'Pipe': return 'Or'
    case 'Xor': return 'XOr'
    case 'Greater': return 'Gt'
    case 'Less': return 'LT'
    case 'GreaterOrEqual': return 'Gte'
    case 'LessOrEqual': return 'Ltr'
    case 'ComparisonEqual': return 'Eq'
    case 'ComparisonNotEqual': return 'Neq'
    case 'AndAnd': return 'LAnd'
    case 'OrOr': return 'LOr'
    default: return null
  }
}

export const parseStatement = (
  statement: Node[],
  start: number,
): {
  statement: StatementNode
  end: number
} => {
  let pos = start

  const parsePrimary = (): StatementNode => {
    const node = statement[pos]

    if (node.type === 'NumberLiteral') {
      ++pos
      return { type: 'NumberLiteral', value: Number.parseInt(node.value, 10), dataType: 'int' }
    }

    if (node.type === 'Not') {
      ++pos
      return { type: 'UnaryOperation', operator: 'Not', operand: parsePrimary() }
    }

    if (node.type === 'Minus') {
      ++pos
      return { type: 'UnaryOperation', operator: 'Neg', operand: parsePrimary() }
    }

    if (node.type === 'IncByOne') {
      ++pos
      return { type: 'UnaryOperation', operator: 'Inc', operand: parsePrimary() }
    }

    if (node.type === 'DecByOne') {
      ++pos
      return { type: 'UnaryOperation', operator: 'Dec', operand: parsePrimary() }
    }

    if (node.type === 'CodeCave') {
      ++pos
      const inner = parseStatement(node.params, 0)
      return inner.statement
    }

    if (node.type === 'Word') {
      ++pos
      return { type: 'Variable', name: node.value }
    }

    throw new Error(`Unexpected node in statement: ${JSON.stringify(node)}`)
  }

  const parseExpr = (minPrec: number): StatementNode => {
    let left = parsePrimary()

    while (pos < statement.length) {
      const opNode = statement[pos]
      if (opNode.type === 'Terminator') {
        break
      }

      const op = getOperator(opNode)
      if (op === null) {
        break
      }

      const prec = PRECEDENCE[op]
      if (prec < minPrec) {
        break
      }

      ++pos
      const right = parseExpr(prec + 1)
      left = { type: 'BinaryOperation', operator: op, left, right }
    }

    return left
  }

  const result = parseExpr(0)
  return { statement: result, end: pos }
}

export const processor = (ast: Node[]): HighLevelNode[] => {
  const result: HighLevelNode[] = []

  let functionOrVariableDeclarationDataType: DataType | null = null
  let functionOrVariableDeclarationName: string | null = null
  let functionParameters: FunctionParameter[] | null = null
  for (let n = 0; n < ast.length; ++n) {
    const node = ast[n]

    if (functionOrVariableDeclarationName != null && functionOrVariableDeclarationDataType != null) {
      if (functionParameters != null) {
        if (node.type !== 'CodeDomain') {
          throw new Error(`Unexpected node: ${node.type}, expected code domain`)
        }

        result.push({
          type: 'Function',
          name: functionOrVariableDeclarationName,
          dataType: functionOrVariableDeclarationDataType,
          params: functionParameters,
          body: processor(node.body),
        })
        functionOrVariableDeclarationName = null
        functionOrVariableDeclarationDataType = null
        functionParameters = null
        continue
      }

      if (node.type === 'Equal') {
        const { statement, end } = parseStatement(ast, n + 1)
        result.push({
          type: 'VariableDeclaration',
          name: functionOrVariableDeclarationName,
          dataType: functionOrVariableDeclarationDataType,
          statement: statement,
        })
        n = end
        functionOrVariableDeclarationName = null
        functionOrVariableDeclarationDataType = null
        functionParameters = null
        continue
      }

      if (node.type !== 'CodeCave') {
        throw new Error(`Unexpected node: ${JSON.stringify(node)}, expected function parameters`)
      }

      functionParameters = parseParameters(node.params)
      continue
    }

    if (node.type === 'Word') {
      if (functionOrVariableDeclarationDataType != null) {
        if (RESERVED_WOrDS.includes(node.value)) {
          throw new Error(`Function or variable declaration cannot be a reserved word: ${node.value}`)
        }

        functionOrVariableDeclarationName = node.value
        continue
      }

      if (DATA_TYPES.includes(node.value as DataType)) {
        functionOrVariableDeclarationDataType = node.value as DataType
        continue
      }

      if (node.value === 'return') {
        const { statement, end } = parseStatement(ast, n + 1)
        result.push({
          type: 'Return',
          statement,
        })
        n = end
        continue
      }

      throw new Error(`Unexpected word: ${node.value}`)
    }
  }

  return result
}
