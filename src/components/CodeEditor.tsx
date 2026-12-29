import { useEffect, useRef } from 'react';
import { Annotation, Compartment, EditorState, StateEffect, StateField } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  type DecorationSet,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { flaskPathHighlight, languageSupport } from '../lib/highlight';
import type { CodeLanguage } from '../types/curriculum';

const EXTRA_KEYS = ['Tab', '(', ')', '[', ']', '{', '}', ':', "'", '"', '=', '_', '<', '>'];

interface CodeEditorProps {
  value: string;
  language: CodeLanguage;
  onChange?: (next: string) => void;
  onRunShortcut?: () => void;
  showExtraKeys?: boolean;
  lineWrap?: boolean;
  readOnly?: boolean;
  label?: string;
  /** Line to mark as the source of the last error. */
  errorLine?: number;
  /** Bump this number to scroll to `errorLine` and put the cursor there. */
  jumpToken?: number;
}

/** Marks edits that come from the app (reset, solution) so they are not reported as typing. */
const fromApp = Annotation.define<boolean>();

const setErrorLine = StateEffect.define<number | null>();
const errorLineMark = Decoration.line({ class: 'cm-errorLine' });
const errorLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    let next = tr.docChanged ? Decoration.none : marks;
    for (const effect of tr.effects) {
      if (!effect.is(setErrorLine)) continue;
      next =
        effect.value && effect.value <= tr.state.doc.lines
          ? Decoration.set([errorLineMark.range(tr.state.doc.line(effect.value).from)])
          : Decoration.none;
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const editorTheme = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--text)' },
  '.cm-gutters': {
    backgroundColor: 'var(--code-gutter)',
    color: 'var(--text-muted)',
    borderRight: '1px solid var(--border)',
  },
  '.cm-activeLine': { backgroundColor: 'color-mix(in srgb, var(--accent) 7%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'var(--surface-sunk)', color: 'var(--text)' },
  '.cm-content': { caretColor: 'var(--accent)' },
  '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
    { backgroundColor: 'var(--code-sel)' },
  '&.cm-focused .cm-matchingBracket': {
    backgroundColor: 'var(--accent-soft)',
    outline: '1px solid var(--accent)',
  },
  '.cm-errorLine': {
    backgroundColor: 'var(--err-bg)',
    boxShadow: 'inset 3px 0 0 var(--err)',
  },
});

export function CodeEditor({
  value,
  language,
  onChange,
  onRunShortcut,
  showExtraKeys,
  lineWrap = true,
  readOnly = false,
  label = 'Code editor',
  errorLine,
  jumpToken = 0,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);
  const langCompartment = useRef(new Compartment());
  const wrapCompartment = useRef(new Compartment());

  onChangeRef.current = onChange;
  onRunRef.current = onRunShortcut;

  useEffect(() => {
    if (!containerRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        readOnly ? [EditorState.readOnly.of(true)] : [highlightActiveLine(), highlightActiveLineGutter()],
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        // Runs before the default keymap, which would otherwise insert a blank line.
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
        indentUnit.of(language === 'python' ? '    ' : '  '),
        syntaxHighlighting(flaskPathHighlight),
        editorTheme,
        errorLineField,
        langCompartment.current.of(languageSupport(language)),
        wrapCompartment.current.of(lineWrap ? EditorView.lineWrapping : []),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !update.transactions.some((tr) => tr.annotation(fromApp))) {
            onChangeRef.current?.(update.state.doc.toString());
          }
        }),
        EditorView.contentAttributes.of({
          'aria-label': label,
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
    // Created once per mount. Callers pass a `key` when the file changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bring in changes made outside the editor, such as Reset or the solution.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        annotations: fromApp.of(true),
      });
    }
  }, [value]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: langCompartment.current.reconfigure(languageSupport(language)),
    });
  }, [language]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: wrapCompartment.current.reconfigure(lineWrap ? EditorView.lineWrapping : []),
    });
  }, [lineWrap]);

  useEffect(() => {
    viewRef.current?.dispatch({ effects: setErrorLine.of(errorLine ?? null) });
  }, [errorLine]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !jumpToken || !errorLine || errorLine > view.state.doc.lines) return;
    const line = view.state.doc.line(errorLine);
    view.dispatch({
      selection: { anchor: line.to },
      effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
    });
    view.focus();
    // Only an explicit jump should move the cursor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpToken]);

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
      {!readOnly && (
        <div
          className={`extra-keys ${showExtraKeys ? 'is-shown' : ''}`}
          role="toolbar"
          aria-label="Coding symbols"
        >
          {EXTRA_KEYS.map((keyLabel) => (
            <button
              key={keyLabel}
              type="button"
              className="extra-key"
              onMouseDown={(e) => {
                // Keep focus, and the phone keyboard, in the editor.
                e.preventDefault();
              }}
              onClick={() => insertToken(keyLabel)}
              aria-label={keyLabel === 'Tab' ? 'Insert 4 spaces' : `Insert ${keyLabel}`}
            >
              {keyLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
