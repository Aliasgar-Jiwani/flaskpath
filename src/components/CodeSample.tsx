import { useEffect, useMemo, type ReactNode } from 'react';
import { StyleModule } from 'style-mod';
import { highlightCode } from '@lezer/highlight';
import { flaskPathHighlight, languageSupport } from '../lib/highlight';
import type { CodeLanguage } from '../types/curriculum';

/** Read-only code block that uses the same colours as the editor. */
export function CodeSample({ code, language }: { code: string; language: CodeLanguage }) {
  useEffect(() => {
    if (flaskPathHighlight.module) StyleModule.mount(document, flaskPathHighlight.module);
  }, []);

  const nodes = useMemo(() => {
    const out: ReactNode[] = [];
    let key = 0;
    const tree = languageSupport(language).language.parser.parse(code);
    highlightCode(
      code,
      tree,
      flaskPathHighlight,
      (text, classes) => out.push(classes ? <span key={key++} className={classes}>{text}</span> : text),
      () => out.push('\n'),
    );
    return out;
  }, [code, language]);

  return (
    <pre className="code-sample" tabIndex={0}>
      <code>{nodes}</code>
    </pre>
  );
}
