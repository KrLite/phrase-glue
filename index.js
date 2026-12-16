import directive from 'remark-directive'

export default function phraseGlue({ words = [], maxLength = 16, lint = true } = {}) {
  this.use(directive)
  return (tree, file) => {
    function warn(node, rule, reason) {
      if (lint) file.message(reason, node, 'phrase-glue:' + rule)
    }
    function walk(node, inside = false) {
      if (['code','inlineCode','html','yaml','toml','mdxjsEsm','mdxTextExpression','mdxFlowExpression'].includes(node.type)) return
      if (node.type === 'textDirective' && node.name === 'n') {
        const value = content(node).trim()
        if (inside) warn(node, 'nested', '避免嵌套 :n[]')
        if (!value) warn(node, 'empty', '检查空分组或动态内容')
        if ([...value].length > maxLength) warn(node, 'long', '分组较长，请检查窄屏溢出：' + value)
        if (Object.keys(node.attributes || {}).length) warn(node, 'attrs', ':n 不接受属性')
        node.data = { ...node.data, hName: 'span', hProperties: {className: ['phrase-glue']} }
        inside = true
      }
      if (!inside && lint && node.type === 'text') {
        const visible = node.value.replace(/https?:\/\/\S+/gu, '')
        for (const word of words) if (word && visible.includes(word))
          warn(node, 'term', '考虑保护：' + word)
      }
      for (const child of node.children || []) walk(child, inside)
    }
    walk(tree)
  }
}
function content(node) {
  return node.children?.map(content).join('') ?? node.value ?? ''
}
