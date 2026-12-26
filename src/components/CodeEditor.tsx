import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentOnInput, bracketMatching, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import type { CodeLanguage, ThemeMode } from '../types/curriculum';

const EXTRA_KEYS = ['Tab', '(', ')', '[', ']', '{', '}', ':', "'", '"', '=', '_', '<', '>'];

interface CodeEditorProps {
  value: string;
  language: CodeLanguage;
  theme: ThemeMode;
  onChange: (next: string) => void;
  onRunShortcut?: () => void;
  showExtraKeys?: boolean;
  lineWrap?: boolean;
}

function getLangExtension(language: CodeLanguage) {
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

const lightBaseTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#FFFFFF',
      color: '#1E2421',
    },
    '.cm-gutters': {
      backgroundColor: '#F6F3EC',
      color: '#6B675E',
      borderRight: '1px solid #D6CFC0',
    },
    '.cm-activeLine': {
      backgroundColor: '#FAF7F2',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#ECE7DC',
      color: '#1E2421',
    },
    '.cm-content': {
      caretColor: '#B43418',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#B43418',
      borderLeftWidth: '2px',
    },
  },
  { dark: false },
);

const darkBaseTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#191D21',
      color: '#ECEAE4',
    },
    '.cm-gutters': {
      backgroundColor: '#14171A',
      color: '#889299',
      borderRight: '1px solid #2A3137',
    },
    '.cm-activeLine': {
      backgroundColor: '#21272C',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#252C31',
      color: '#ECEAE4',
    },
  },
  { dark: true },
);

export function CodeEditor({
  value,
  language,
  theme,
  onChange,
  onRunShortcut,
  showExtraKeys,
  lineWrap = true,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);
  const themeCompartment = useRef(new Compartment());
  const langCompartment = useRef(new Compartment());
  const wrapCompartment = useRef(new Compartment());

  onChangeRef.current = onChange;
  onRunRef.current = onRunShortcut;

  useEffect(() => {
    if (!containerRef.current) return;

    const themeExtensions =
      theme === 'dark'
        ? [oneDark, darkBaseTheme]
        : [syntaxHighlighting(defaultHighlightStyle, { fallback: true }), lightBaseTheme];

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRunRef.current?.();
              return true;
            },
          },
          indentWithTab,
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorState.tabSize.of(4),
        langCompartment.current.of(getLangExtension(language)),
        themeCompartment.current.of(themeExtensions),
        wrapCompartment.current.of(lineWrap ? EditorView.lineWrapping : []),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        EditorView.contentAttributes.of({
          'aria-label': 'Code editor',
          autocapitalize: 'off',
          autocorrect: 'off',
          spellcheck: 'false',
        }),
      ],
    });

    const view = new EditorView({ state, parent: containerRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Intentionally initialize once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (e.g., Reset or Load Solution or Ticket change)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  // Sync theme changes dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const themeExtensions =
      theme === 'dark'
        ? [oneDark, darkBaseTheme]
        : [syntaxHighlighting(defaultHighlightStyle, { fallback: true }), lightBaseTheme];
    view.dispatch({
      effects: themeCompartment.current.reconfigure(themeExtensions),
    });
  }, [theme]);

  // Sync language changes dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartment.current.reconfigure(getLangExtension(language)),
    });
  }, [language]);

  // Sync line wrap changes dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: wrapCompartment.current.reconfigure(lineWrap ? EditorView.lineWrapping : []),
    });
  }, [lineWrap]);

  const insertToken = (token: string) => {
    const view = viewRef.current;
    if (!view) return;
    const text = token === 'Tab' ? '    ' : token;
    const sel = view.state.selection.main;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: text },
      selection: { anchor: sel.from + text.length },
    });
    view.focus();
  };

  return (
    <div className="editor-wrapper">
      <div className="editor-host" ref={containerRef} />
      <div
        className={`extra-keys-row ${showExtraKeys ? 'is-force-shown' : ''}`}
        role="toolbar"
        aria-label="Coding symbols"
      >
        {EXTRA_KEYS.map((keyLabel) => (
          <button
            key={keyLabel}
            type="button"
            className="extra-key-btn"
            onMouseDown={(e) => {
              // Keep focus inside CodeMirror on desktop/Android
              e.preventDefault();
            }}
            onClick={() => insertToken(keyLabel)}
            aria-label={keyLabel === 'Tab' ? 'Insert 4 spaces' : `Insert ${keyLabel}`}
          >
            {keyLabel}
          </button>
        ))}
      </div>
    </div>
  );
}
