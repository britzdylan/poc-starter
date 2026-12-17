const DIRECTIVE =
  /^\s*(?:eslint(?:-disable|-enable|-env)?\b|globals?\s|exported\s|@ts-(?:check|nocheck|ignore|expect-error)\b|\/\s*<(?:reference|amd-module|amd-dependency)\b|prettier-ignore\b|@vite-ignore\b|webpack[A-Z]\w*\s*:|[#@]__(?:PURE|NO_SIDE_EFFECTS)__\b|istanbul\s+ignore\b|[cv]8\s+ignore\b|@jsx(?:ImportSource|Runtime|Frag)?\b|@vitest-environment\b|@vue-ignore\b|vue-ignore\b)/

function isDirective(text) {
  return DIRECTIVE.test(text)
}

function removalRange(text, start, end) {
  let before = start
  while (before > 0 && (text[before - 1] === ' ' || text[before - 1] === '\t')) before--
  let after = end
  while (after < text.length && (text[after] === ' ' || text[after] === '\t')) after++

  if (text[before - 1] === '{' && text[after] === '}') {
    return removalRange(text, before - 1, after + 1)
  }

  const startsLine = before === 0 || text[before - 1] === '\n'
  const endsLine = after === text.length || text[after] === '\n' || text[after] === '\r'

  if (startsLine && endsLine) {
    if (text[after] === '\r') after++
    if (text[after] === '\n') after++
    return [before, after]
  }
  if (endsLine) return [before, end]
  return [start, after]
}

const noComments = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description: 'Disallow comments in source code, except tool directives',
    },
    messages: {
      noComment: 'Comments are not allowed. Name things so the code explains itself.',
    },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode
    const text = sourceCode.text

    function report(loc, range) {
      context.report({
        loc,
        messageId: 'noComment',
        fix: (fixer) => fixer.removeRange(removalRange(text, range[0], range[1])),
      })
    }

    function checkScriptComment(comment) {
      if (comment.type === 'Shebang') return
      if (isDirective(comment.value)) return
      report(comment.loc, comment.range)
    }

    function checkHtmlComment(node) {
      const value = node.value ?? text.slice(node.range[0] + 4, node.range[1] - 3)
      if (isDirective(value)) return
      report(node.loc, node.range)
    }

    return {
      'Program:exit'(program) {
        for (const comment of sourceCode.getAllComments()) checkScriptComment(comment)
        const templateComments = program.templateBody?.comments ?? []
        for (const comment of templateComments) checkHtmlComment(comment)
      },
      AstroHTMLComment: checkHtmlComment,
    }
  },
}

const plugin = {
  meta: { name: '@poc/eslint-plugin' },
  rules: { 'no-comments': noComments },
}

export const noCommentsConfig = {
  name: 'poc/no-comments',
  files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts', '**/*.vue', '**/*.astro'],
  plugins: { poc: plugin },
  rules: { 'poc/no-comments': 'error' },
}

export default plugin
