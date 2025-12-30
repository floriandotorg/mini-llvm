import { describe, expect, it } from 'vitest'
import type { Node } from './parser.ts'
import { parseParameters, parseStatement } from './processor.ts'

describe('parseParameters', () => {
  it('parses empty parameters', () => {
    const params: Node[] = []
    expect(parseParameters(params)).toEqual([])
  })
})

describe('parseStatement - operator precedence', () => {
  describe('parentheses (highest priority)', () => {
    it('parses (a + b) * c with parentheses taking precedence', () => {
      const nodes: Node[] = [
        { type: 'CodeCave', params: [
          { type: 'Word', value: 'a' },
          { type: 'Plus' },
          { type: 'Word', value: 'b' },
        ]},
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Mul',
        left: {
          type: 'BinaryOperation',
          operator: 'Add',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })
  })

  describe('Multiplication, division, modulus', () => {
    it('parses a * b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Mul',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a / b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'ForwardSlash', value: '/' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Div',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a * b / c left-to-right', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'b' },
        { type: 'ForwardSlash', value: '/' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Div',
        left: {
          type: 'BinaryOperation',
          operator: 'Mul',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })
  })

  describe('Addition and subtraction', () => {
    it('parses a + b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Add',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a - b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Minus', value: '-' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Sub',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a + b - c left-to-right', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'Word', value: 'b' },
        { type: 'Minus', value: '-' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Sub',
        left: {
          type: 'BinaryOperation',
          operator: 'Add',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })
  })

  describe('Multiplication has higher precedence than Addition', () => {
    it('parses a + b * c with Multiplication first', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'Word', value: 'b' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Add',
        left: { type: 'Variable', name: 'a' },
        right: {
          type: 'BinaryOperation',
          operator: 'Mul',
          left: { type: 'Variable', name: 'b' },
          right: { type: 'Variable', name: 'c' },
        },
      })
    })

    it('parses a * b + c with Multiplication first', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'b' },
        { type: 'Plus' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Add',
        left: {
          type: 'BinaryOperation',
          operator: 'Mul',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })

    it('parses a * b + c * d', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'b' },
        { type: 'Plus' },
        { type: 'Word', value: 'c' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'd' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Add',
        left: {
          type: 'BinaryOperation',
          operator: 'Mul',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: {
          type: 'BinaryOperation',
          operator: 'Mul',
          left: { type: 'Variable', name: 'c' },
          right: { type: 'Variable', name: 'd' },
        },
      })
    })
  })

  describe('comparison operators', () => {
    it('parses a > b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Greater', value: '>' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Gt',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a < b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Less', value: '<' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LT',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a >= b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'GreaterOrEqual' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Gte',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a <= b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'LessOrEqual' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Ltr',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a + b > c with Addition first', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'Word', value: 'b' },
        { type: 'Greater', value: '>' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Gt',
        left: {
          type: 'BinaryOperation',
          operator: 'Add',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })
  })

  describe('equality operators', () => {
    it('parses a == b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'ComparisonEqual', value: '==' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Eq',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a != b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'ComparisonNotEqual', value: '!=' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Neq',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a > b == c > d with comparison before equality', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Greater', value: '>' },
        { type: 'Word', value: 'b' },
        { type: 'ComparisonEqual', value: '==' },
        { type: 'Word', value: 'c' },
        { type: 'Greater', value: '>' },
        { type: 'Word', value: 'd' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Eq',
        left: {
          type: 'BinaryOperation',
          operator: 'Gt',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: {
          type: 'BinaryOperation',
          operator: 'Gt',
          left: { type: 'Variable', name: 'c' },
          right: { type: 'Variable', name: 'd' },
        },
      })
    })
  })

  describe('logical And', () => {
    it('parses a && b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'AndAnd' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LAnd',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a == b && c == d with equality before And', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'ComparisonEqual', value: '==' },
        { type: 'Word', value: 'b' },
        { type: 'AndAnd' },
        { type: 'Word', value: 'c' },
        { type: 'ComparisonEqual', value: '==' },
        { type: 'Word', value: 'd' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LAnd',
        left: {
          type: 'BinaryOperation',
          operator: 'Eq',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: {
          type: 'BinaryOperation',
          operator: 'Eq',
          left: { type: 'Variable', name: 'c' },
          right: { type: 'Variable', name: 'd' },
        },
      })
    })
  })

  describe('logical Or', () => {
    it('parses a || b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'OrOr' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LOr',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a && b || c with And before Or', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'AndAnd' },
        { type: 'Word', value: 'b' },
        { type: 'OrOr' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LOr',
        left: {
          type: 'BinaryOperation',
          operator: 'LAnd',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })

    it('parses a || b && c with And before Or (right side)', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'OrOr' },
        { type: 'Word', value: 'b' },
        { type: 'AndAnd' },
        { type: 'Word', value: 'c' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LOr',
        left: { type: 'Variable', name: 'a' },
        right: {
          type: 'BinaryOperation',
          operator: 'LAnd',
          left: { type: 'Variable', name: 'b' },
          right: { type: 'Variable', name: 'c' },
        },
      })
    })
  })

  describe('complex expressions with full precedence chain', () => {
    it('parses a + b * c > d == e && f || g', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'Word', value: 'b' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'c' },
        { type: 'Greater', value: '>' },
        { type: 'Word', value: 'd' },
        { type: 'ComparisonEqual', value: '==' },
        { type: 'Word', value: 'e' },
        { type: 'AndAnd' },
        { type: 'Word', value: 'f' },
        { type: 'OrOr' },
        { type: 'Word', value: 'g' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LOr',
        left: {
          type: 'BinaryOperation',
          operator: 'LAnd',
          left: {
            type: 'BinaryOperation',
            operator: 'Eq',
            left: {
              type: 'BinaryOperation',
              operator: 'Gt',
              left: {
                type: 'BinaryOperation',
                operator: 'Add',
                left: { type: 'Variable', name: 'a' },
                right: {
                  type: 'BinaryOperation',
                  operator: 'Mul',
                  left: { type: 'Variable', name: 'b' },
                  right: { type: 'Variable', name: 'c' },
                },
              },
              right: { type: 'Variable', name: 'd' },
            },
            right: { type: 'Variable', name: 'e' },
          },
          right: { type: 'Variable', name: 'f' },
        },
        right: { type: 'Variable', name: 'g' },
      })
    })

    it('parses (a + b) * (c - d) / e', () => {
      const nodes: Node[] = [
        { type: 'CodeCave', params: [
          { type: 'Word', value: 'a' },
          { type: 'Plus' },
          { type: 'Word', value: 'b' },
        ]},
        { type: 'Pointer', value: '*' },
        { type: 'CodeCave', params: [
          { type: 'Word', value: 'c' },
          { type: 'Minus', value: '-' },
          { type: 'Word', value: 'd' },
        ]},
        { type: 'ForwardSlash', value: '/' },
        { type: 'Word', value: 'e' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Div',
        left: {
          type: 'BinaryOperation',
          operator: 'Mul',
          left: {
            type: 'BinaryOperation',
            operator: 'Add',
            left: { type: 'Variable', name: 'a' },
            right: { type: 'Variable', name: 'b' },
          },
          right: {
            type: 'BinaryOperation',
            operator: 'Sub',
            left: { type: 'Variable', name: 'c' },
            right: { type: 'Variable', name: 'd' },
          },
        },
        right: { type: 'Variable', name: 'e' },
      })
    })

    it('parses nested parentheses ((a + b) * c)', () => {
      const nodes: Node[] = [
        { type: 'CodeCave', params: [
          { type: 'CodeCave', params: [
            { type: 'Word', value: 'a' },
            { type: 'Plus' },
            { type: 'Word', value: 'b' },
          ]},
          { type: 'Pointer', value: '*' },
          { type: 'Word', value: 'c' },
        ]},
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Mul',
        left: {
          type: 'BinaryOperation',
          operator: 'Add',
          left: { type: 'Variable', name: 'a' },
          right: { type: 'Variable', name: 'b' },
        },
        right: { type: 'Variable', name: 'c' },
      })
    })

    it('parses a * b + c * d - e / f', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'b' },
        { type: 'Plus' },
        { type: 'Word', value: 'c' },
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'd' },
        { type: 'Minus', value: '-' },
        { type: 'Word', value: 'e' },
        { type: 'ForwardSlash', value: '/' },
        { type: 'Word', value: 'f' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Sub',
        left: {
          type: 'BinaryOperation',
          operator: 'Add',
          left: {
            type: 'BinaryOperation',
            operator: 'Mul',
            left: { type: 'Variable', name: 'a' },
            right: { type: 'Variable', name: 'b' },
          },
          right: {
            type: 'BinaryOperation',
            operator: 'Mul',
            left: { type: 'Variable', name: 'c' },
            right: { type: 'Variable', name: 'd' },
          },
        },
        right: {
          type: 'BinaryOperation',
          operator: 'Div',
          left: { type: 'Variable', name: 'e' },
          right: { type: 'Variable', name: 'f' },
        },
      })
    })
  })

  describe('bitwise operators', () => {
    it('parses a & b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'And', value: '&' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'And',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a | b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Pipe', value: '|' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Or',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })

    it('parses a ^ b', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Xor', value: '^' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'XOr',
        left: { type: 'Variable', name: 'a' },
        right: { type: 'Variable', name: 'b' },
      })
    })
  })

  describe('unary operators', () => {
    it('parses !a', () => {
      const nodes: Node[] = [
        { type: 'Not', value: '!' },
        { type: 'Word', value: 'a' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'UnaryOperation',
        operator: 'Not',
        operand: { type: 'Variable', name: 'a' },
      })
    })

    it('parses -a', () => {
      const nodes: Node[] = [
        { type: 'Minus', value: '-' },
        { type: 'Word', value: 'a' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'UnaryOperation',
        operator: 'Neg',
        operand: { type: 'Variable', name: 'a' },
      })
    })

    it('parses ++a', () => {
      const nodes: Node[] = [
        { type: 'IncByOne' },
        { type: 'Word', value: 'a' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'UnaryOperation',
        operator: 'Inc',
        operand: { type: 'Variable', name: 'a' },
      })
    })

    it('parses --a', () => {
      const nodes: Node[] = [
        { type: 'DecByOne' },
        { type: 'Word', value: 'a' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'UnaryOperation',
        operator: 'Dec',
        operand: { type: 'Variable', name: 'a' },
      })
    })

    it('parses !a && b with unary having highest precedence', () => {
      const nodes: Node[] = [
        { type: 'Not', value: '!' },
        { type: 'Word', value: 'a' },
        { type: 'AndAnd' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'LAnd',
        left: {
          type: 'UnaryOperation',
          operator: 'Not',
          operand: { type: 'Variable', name: 'a' },
        },
        right: { type: 'Variable', name: 'b' },
      })
    })
  })

  describe('simple values', () => {
    it('parses single variable', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'x' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({ type: 'Variable', name: 'x' })
      expect(result.end).toBe(1)
    })

    it('returns correct end index', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'Word', value: 'b' },
        { type: 'Terminator', value: ';' },
        { type: 'Word', value: 'next' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.end).toBe(3)
    })
  })

  describe('number literals', () => {
    it('parses number literal', () => {
      const nodes: Node[] = [
        { type: 'NumberLiteral', value: '10' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({ type: 'NumberLiteral', value: 10, dataType: 'int' })
    })

    it('parses number literal in statement', () => {
      const nodes: Node[] = [
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'NumberLiteral', value: '10' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({ type: 'BinaryOperation', operator: 'Add', left: { type: 'Variable', name: 'a' }, right: { type: 'NumberLiteral', value: 10, dataType: 'int' } })
    })
  })

  describe('complex formula with parentheses', () => {
    it('parses (3 + 4) * a + 1', () => {
      const nodes: Node[] = [
        { type: 'CodeCave', params: [
          { type: 'NumberLiteral', value: '3' },
          { type: 'Plus' },
          { type: 'NumberLiteral', value: '4' },
        ]},
        { type: 'Pointer', value: '*' },
        { type: 'Word', value: 'a' },
        { type: 'Plus' },
        { type: 'NumberLiteral', value: '1' },
        { type: 'Terminator', value: ';' },
      ]
      const result = parseStatement(nodes, 0)
      expect(result.statement).toEqual({
        type: 'BinaryOperation',
        operator: 'Add',
        left: { type: 'BinaryOperation', operator: 'Mul', left: { type: 'BinaryOperation', operator: 'Add', left: { type: 'NumberLiteral', value: 3, dataType: 'int' }, right: { type: 'NumberLiteral', value: 4, dataType: 'int' } }, right: { type: 'Variable', name: 'a' } },
        right: { type: 'NumberLiteral', value: 1, dataType: 'int' },
      })
    })
  })
})
