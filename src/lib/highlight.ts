import { HighlightStyle, type LanguageSupport } from '@codemirror/language';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import { tags as t } from '@lezer/highlight';
import type { CodeLanguage } from '../types/curriculum';

export function languageSupport(language: CodeLanguage): LanguageSupport {
  switch (language) {
    case 'html':
      return html();
    case 'css':
      return css();
    case 'javascript':
      return javascript();
    case 'sql':
      return sql();
    default:
      return python();
  }
}

export function languageFromFilename(filename: string): CodeLanguage {
  if (filename.endsWith('.html')) return 'html';
  if (filename.endsWith('.css')) return 'css';
  if (filename.endsWith('.js')) return 'javascript';
  if (filename.endsWith('.sql')) return 'sql';
  return 'python';
}

/** Lesson examples do not always match the ticket's own file type, so look at the code itself. */
export function guessLanguage(code: string, fallback: CodeLanguage): CodeLanguage {
  const start = code.trimStart();
  if (start.startsWith('<')) return 'html';
  if (fallback === 'html') return /^[.#@a-z][\w\s.#:-]*\{/i.test(start) ? 'css' : 'javascript';
  return fallback;
}

/** Colours come from CSS variables, so one style serves light and dark mode. */
export const flaskPathHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.modifier, t.controlKeyword], color: 'var(--syn-keyword)' },
  { tag: [t.string, t.special(t.string), t.regexp], color: 'var(--syn-string)' },
  { tag: [t.number, t.bool, t.null, t.atom, t.unit, t.color], color: 'var(--syn-number)' },
  { tag: [t.comment, t.docComment], color: 'var(--syn-comment)' },
  {
    tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName), t.className, t.meta],
    color: 'var(--syn-func)',
  },
  { tag: [t.tagName, t.angleBracket], color: 'var(--syn-tag)' },
  { tag: [t.attributeName, t.propertyName], color: 'var(--syn-attr)' },
  { tag: t.attributeValue, color: 'var(--syn-string)' },
  { tag: t.heading, fontWeight: '700' },
  { tag: t.invalid, color: 'var(--err)' },
]);
