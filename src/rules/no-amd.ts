/** Rule to prefer imports to AMD */

import { createRule, declaredVariable } from '../utils/index.js'

export type MessageId = 'amd'

export default createRule<[], MessageId>({
  name: 'no-amd',
  meta: {
    type: 'suggestion',
    docs: {
      category: 'Module systems',
      description: 'Forbid AMD `require` and `define` calls.',
    },
    schema: [],
    messages: {
      amd: 'Expected imports instead of AMD {{type}}().',
    },
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        if (context.sourceCode.getScope(node).type !== 'module') {
          return
        }

        if (node.callee.type !== 'Identifier') {
          return
        }

        if (node.callee.name !== 'require' && node.callee.name !== 'define') {
          return
        }

        // a `define` or `require` declared in this file is not the AMD one,
        // unless it is only an ambient `declare` of the global
        const variable = declaredVariable(context, node.callee)
        if (
          variable?.defs.some(
            def =>
              def.node.type !== 'TSDeclareFunction' &&
              !(
                def.parent?.type === 'VariableDeclaration' && def.parent.declare
              ),
          )
        ) {
          return
        }

        // todo: capture define((require, module, exports) => {}) form?
        if (node.arguments.length !== 2) {
          return
        }

        const modules = node.arguments[0]

        if (modules.type !== 'ArrayExpression') {
          return
        }

        // todo: check second arg type? (identifier or callback)

        context.report({
          node,
          messageId: 'amd',
          data: {
            type: node.callee.name,
          },
        })
      },
    }
  },
})
