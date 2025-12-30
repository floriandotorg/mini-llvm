import type { Token } from './tokenizer.ts'

export type Node =
  | {
      type: 'ComparisonEqual' | 'Equal' | 'Pointer' | 'Macro' | 'ComparisonNotEqual' | 'Not' | 'Word' | 'Question' | 'Less' | 'And' | 'Or' | 'Greater' | 'XorEqual' | 'Xor' | 'Delimiter' | 'Colon' | 'Terminator' | 'Dot' | 'NumberLiteral' | 'StringLiteral' | 'ForwardSlash' | 'Minus' | 'Pipe'
      value: string
    }
  | {
      type: 'CodeCave'
      name?: string
      params: Node[]
    }
  | {
      type: 'Tab' | 'Newline' | 'CRet' | 'Backspace' | 'Alert' | 'VTab' | 'Hex' | 'Oct' | 'QueMark' | 'IncByNum' | 'IncByOne' | 'Plus' | 'DecByOne' | 'DecByNum' | 'Arrow' | 'LessOrEqual' | 'AndAnd' | 'OrOr' | 'GreaterOrEqual'
    }
  | {
      type: 'Program' | 'CodeDomain'
      body: Node[]
    }
  | {
      type: 'Arr'
      params: Node[]
    }

// Now we start parsing. We define a function named parser which accepts our tokens array.
export const parser = (tokens: Token[]) => {
  let current = 0

  // Inside it, we define another function called walk() which enables use to do some recursive acrobatics
  const walk = (): Node => {
    let token = tokens[current]

    /* if the the current token type is equal, then we should check all different possibilities
    such as == and = */
    if (token.type === 'equal') {
      if (tokens[++current].type === 'equal') {
        ++current
        return {
          type: 'ComparisonEqual',
          value: token.value + token.value,
        }
      } else {
        return {
          type: 'Equal',
          value: token.value,
        }
      }
    }

    if (token.type === 'star') {
      current++
      return {
        type: 'Pointer',
        value: token.value,
      }
    }

    if (token.type === 'hash') {
      current++
      return {
        type: 'Macro',
        value: token.value,
      }
    }

    // if the token type is 'not' (!), then we check for != too
    if (token.type === 'not') {
      if (tokens[++current].type === 'equal') {
        ++current
        return {
          type: 'ComparisonNotEqual',
          value: `${token.value}=`,
        }
      } else {
        return {
          type: 'Not',
          value: token.value,
        }
      }
    }

    // yawwn, same...
    if (token.type === 'plus') {
      if (tokens[++current].type === 'equal') {
        ++current
        return {
          type: 'IncByNum',
        }
      } else if (tokens[current].type === 'plus') {
        ++current
        return {
          type: 'IncByOne',
        }
      } else {
        return {
          type: 'Plus',
        }
      }
    }

    // same but we remember the arrow sign =>
    if (token.type === 'minus') {
      if (tokens[++current].type === 'minus') {
        current++
        return {
          type: 'DecByOne',
        }
      } else if (tokens[current].type === 'equal') {
        current++
        return {
          type: 'DecByNum',
        }
      } else if (tokens[current].type === 'greater') {
        current++
        return {
          type: 'Arrow',
        }
      } else {
        return {
          type: 'Minus',
          value: token.value,
        }
      }
    }

    // if it's a name token, we chaning it to Word. Don't ask.. :D
    if (token.type === 'name') {
      current++
      return {
        type: 'Word',
        value: token.value,
      }
    }

    if (token.type === 'question') {
      current++
      return {
        type: 'Question',
        value: token.value,
      }
    }

    if (token.type === 'less') {
      if (tokens[++current].type === 'equal') {
        current++
        return {
          type: 'LessOrEqual',
        }
      } else {
        return {
          type: 'Less',
          value: token.value,
        }
      }
    }

    if (token.type === 'and') {
      if (tokens[++current].type === 'and') {
        current++
        return {
          type: 'AndAnd',
        }
      } else {
        return {
          type: 'And',
          value: token.value,
        }
      }
    }

    if (token.type === 'pipe') {
      if (tokens[++current].type === 'pipe') {
        current++
        return {
          type: 'OrOr',
        }
      } else {
        return {
          type: 'Pipe',
          value: token.value,
        }
      }
    }

    if (token.type === 'greater') {
      if (tokens[++current].type === 'equal') {
        current++
        return {
          type: 'GreaterOrEqual',
        }
      } else {
        return {
          type: 'Greater',
          value: token.value,
        }
      }
    }

    if (token.type === 'caret') {
      if (tokens[++current].type === 'equal') {
        current++
        return {
          type: 'XorEqual',
          value: '^=',
        }
      } else {
        return {
          type: 'Xor',
          value: token.value,
        }
      }
    }

    if (token.type === 'comma') {
      current++
      return {
        type: 'Delimiter',
        value: token.value,
      }
    }

    if (token.type === 'colon') {
      current++
      return {
        type: 'Colon',
        value: token.value,
      }
    }

    if (token.type === 'backslash') {
      token = tokens[++current]
      if (token.type === 'name') {
        if (token.value === 't') {
          current++
          return {
            type: 'Tab',
          }
        }

        if (token.value === 'n') {
          current++
          return {
            type: 'Newline',
          }
        }

        if (token.value === 'r') {
          current++
          return {
            type: 'CRet',
          }
        }

        if (token.value === 'b') {
          current++
          return {
            type: 'Backspace',
          }
        }

        if (token.value === 'a') {
          current++
          return {
            type: 'Alert',
          }
        }

        if (token.value === 'v') {
          current++
          return {
            type: 'VTab',
          }
        }

        if (token.value === 'x') {
          current++
          return {
            type: 'Hex',
          }
        }

        if (token.value === 'o') {
          current++
          return {
            type: 'Oct',
          }
        }
      }

      if (token.type === 'question') {
        current++
        return {
          type: 'QueMark',
        }
      }
    }

    /* here we perform some recursive acrobatics. If we encounter an opening bracket, we create a
    new node, call our walk fuction again and push whatever there is inside the bracket,
    inside a child node. When we reach the closing bracket, we stop and push the child node,
    in its parent node */
    if (token.type === 'bracket' && token.value === '[') {
      token = tokens[++current]

      const node: Node = {
        type: 'Arr',
        params: [],
      }

      while (token.type !== 'bracket' || (token.type === 'bracket' && token.value !== ']')) {
        node.params.push(walk())
        token = tokens[current]
      }
      current++
      return node
    }

    // same story here. This time we call it a 'CodeDomain'.
    if (token.type === 'curly' && token.value === '{') {
      token = tokens[++current]

      const node: Node = {
        type: 'CodeDomain',
        body: [],
      }

      while (token.type !== 'curly' || (token.type === 'curly' && token.value !== '}')) {
        node.body.push(walk())
        token = tokens[current]
      }
      current++
      return node
    }

    if (token.type === 'semi') {
      current++
      return {
        type: 'Terminator',
        value: token.value,
      }
    }

    if (token.type === 'dot') {
      current++
      return {
        type: 'Dot',
        value: token.value,
      }
    }

    if (token.type === 'number') {
      current++
      return {
        type: 'NumberLiteral',
        value: token.value,
      }
    }

    if (token.type === 'string') {
      current++
      return {
        type: 'StringLiteral',
        value: token.value,
      }
    }

    if (token.type === 'forwardslash') {
      current++
      return {
        type: 'ForwardSlash',
        value: token.value,
      }
    }

    // same as brackets and curly braces but for parentheses, we call it 'CodeCave'
    if (token.type === 'paren' && token.value === '(') {
      token = tokens[++current]
      const prevToken = tokens[current - 2]
      let node: Node
      if (prevToken != null && prevToken.type === 'name') {
        node = {
          type: 'CodeCave',
          name: prevToken.value,
          params: [],
        }
      } else {
        node = {
          type: 'CodeCave',
          params: [],
        }
      }

      while (token.type !== 'paren' || (token.type === 'paren' && token.value !== ')')) {
        node.params.push(walk())
        token = tokens[current]
      }

      current++
      return node
    }

    //if we don't recognize the token, we throw an error.
    throw new TypeError(token.type)
  }

  // we declare this variable named AST, and start our walk() function to parse our tokens.
  const ast: Node = {
    type: 'Program',
    body: [],
  }

  while (current < tokens.length) {
    ast.body.push(walk())
  }

  return ast
}
