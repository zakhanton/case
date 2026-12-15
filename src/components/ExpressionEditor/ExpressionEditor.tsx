import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { IconButton } from '../Button';
import { Container } from '../Container';
import { Icon } from '../Icon';
import { Field } from '../Input/Field';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../Item';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import {
  checkFormula,
  checkJson,
  defaultFunctions,
  formatJson,
  tokenize,
  type Diagnostic,
  type ExpressionFunction,
  type ExpressionLanguage,
  type ExpressionVariable,
  type TokenType,
} from './syntax';

export type ExpressionEditorSize = 's' | 'm';
export type ExpressionVariableStyle = 'text' | 'pill';
export type ExpressionEditorRows = 1 | 3 | 6 | 10 | 20;

export interface ExpressionEditorProps {
  /** `formula` (default): a KPI formula built from variables and functions. `json`: a widget configuration. */
  language?: ExpressionLanguage;
  /** Controlled text. Leave out to let the editor keep its own text (starting from `defaultValue`). */
  value?: string;
  /** Starting text when uncontrolled. */
  defaultValue?: string;
  /** Called on every change of the text. */
  onValueChange?: (value: string) => void;
  /** Title in the editor header, Title Case ("Net Operating Income", "Widget Configuration"). */
  title?: string;
  /** Label above the editor, sentence case, like `Input`. Also its accessible name. */
  label?: ReactNode;
  /**
   * Variables and formulas a formula can use, by reference (`rentroll.noi`). They are suggested while typing (by
   * reference or name), and any other reference is marked "Unknown variable". Without them, only the
   * `namespace.key` shape is checked.
   */
  variables?: ExpressionVariable[];
  /** Functions a formula can call. Defaults to ABS, AVG, IF, MAX, MIN, PREV, ROUND, SUM. */
  functions?: ExpressionFunction[];
  /** How variables look in a formula: `text` (colored text, default) or `pill` (colored text on a tinted background). */
  variableStyle?: ExpressionVariableStyle;
  /** `m` (default): Body M code. `s`: Body S code, for narrow panels and read-only snippets. */
  size?: ExpressionEditorSize;
  /** Line numbers in a gutter. Default: on for JSON, off for formulas. */
  lineNumbers?: boolean;
  /** Wrap long lines at the start (the header button switches it). Default: on for formulas, off for JSON. */
  defaultWrap?: boolean;
  /** Lines the editor shows at least. Default 3 for formulas, 10 for JSON. */
  rows?: ExpressionEditorRows;
  /** Lines before the editor scrolls. Default 6 for formulas, 20 for JSON. */
  maxRows?: ExpressionEditorRows;
  /** Placeholder, sentence case. */
  placeholder?: string;
  /** Text can be selected and copied, not changed. Hides the status bar. */
  readOnly?: boolean;
  disabled?: boolean;
  /** An error from outside the editor (e.g. the server rejected the formula). Shown in the status bar instead of the editor's own check. */
  error?: string;
  /** Check the text as it changes and show problems in the status bar. Default `true`. */
  validate?: boolean;
  /** Text in the status bar while the text is valid, e.g. the formula's result for the current period. */
  hint?: ReactNode;
  /** Extra ghost `s` icon buttons in the header, before Copy. */
  actions?: ReactNode;
  className?: string;
}

const languageNames: Record<ExpressionLanguage, string> = {
  formula: 'Formula',
  json: 'JSON',
};

/** Code text: Noto Sans Mono in the size's text style. */
const fontClasses: Record<ExpressionEditorSize, string> = {
  m: 'font-mono text-body-m',
  s: 'font-mono text-body-s',
};

// Height of `rows` lines plus py-l (8px top and bottom), on the 4px scale: Body M lines are 20px, Body S 16px.
const minHeights: Record<ExpressionEditorSize, Record<ExpressionEditorRows, string>> = {
  m: {
    1: 'min-h-9',
    3: 'min-h-19',
    6: 'min-h-34',
    10: 'min-h-54',
    20: 'min-h-104',
  },
  s: {
    1: 'min-h-8',
    3: 'min-h-16',
    6: 'min-h-28',
    10: 'min-h-44',
    20: 'min-h-84',
  },
};
const maxHeights: Record<ExpressionEditorSize, Record<ExpressionEditorRows, string>> = {
  m: {
    1: 'max-h-9',
    3: 'max-h-19',
    6: 'max-h-34',
    10: 'max-h-54',
    20: 'max-h-104',
  },
  s: {
    1: 'max-h-8',
    3: 'max-h-16',
    6: 'max-h-28',
    10: 'max-h-44',
    20: 'max-h-84',
  },
};

/** Syntax colors, all from the existing text tokens: no code-only colors. */
const tokenColors: Record<TokenType, string> = {
  space: '',
  comment: 'text-on-surface-muted',
  number: 'text-on-success-muted',
  string: 'text-on-warning-muted',
  variable: 'text-on-surface-accent',
  function: 'text-on-discovery-muted',
  keyword: 'text-on-danger-muted',
  key: 'text-on-accent-muted',
  operator: 'text-on-surface',
  punctuation: 'text-on-surface-muted',
  invalid: 'text-on-surface-danger',
};

const errorMark = 'underline decoration-wavy decoration-line-danger underline-offset-4';

/** Most suggestions shown at once. */
const MAX_SUGGESTIONS = 6;

type Suggestion = { kind: 'variable'; item: ExpressionVariable } | { kind: 'function'; item: ExpressionFunction };

/** What a suggestion puts in the expression: the reference, or the function name. */
const insertOf = (s: Suggestion) => (s.kind === 'variable' ? s.item.reference : s.item.name);

function findSuggestions(
  query: string,
  variables: ExpressionVariable[],
  functions: ExpressionFunction[],
): Suggestion[] {
  const q = query.toLowerCase();
  // A reference matches from its start, its key (after the dot) or a part after `_`; its name by any word.
  const vars = variables.filter(
    (v) =>
      !q ||
      v.reference.startsWith(q) ||
      v.reference.split('.')[1]?.startsWith(q) ||
      v.reference.includes(`_${q}`) ||
      v.name
        .toLowerCase()
        .split(/\s+/)
        .some((w) => w.startsWith(q)),
  );
  const fns = q.includes('.') ? [] : functions.filter((f) => !q || f.name.startsWith(q.toUpperCase()));
  const all: Suggestion[] = [
    ...vars.map((item) => ({ kind: 'variable' as const, item })),
    ...fns.map((item) => ({ kind: 'function' as const, item })),
  ];
  // Nothing to offer when the word already is the only match.
  if (all.length === 1 && insertOf(all[0]) === query) return [];
  return all.slice(0, MAX_SUGGESTIONS);
}

interface Segment {
  type: TokenType;
  text: string;
  start: number;
  bad: boolean;
}

/** Splits tokens into lines of segments, cut at problem ranges and at the caret so both can be drawn exactly. */
function buildLines(
  text: string,
  language: ExpressionLanguage,
  functions: ExpressionFunction[],
  diagnostics: Diagnostic[],
  marks: number[],
) {
  const cuts = new Set<number>(marks);
  for (const d of diagnostics) cuts.add(d.start).add(d.end);
  const lines: Segment[][] = [[]];
  for (const token of tokenize(text, language, functions)) {
    let from = 0;
    const pieces: [number, number][] = [];
    for (let i = 1; i <= token.text.length; i++) {
      const abs = token.start + i;
      if (i === token.text.length || cuts.has(abs) || token.text[i] === '\n' || token.text[i - 1] === '\n') {
        pieces.push([from, i]);
        from = i;
      }
    }
    for (const [a, b] of pieces) {
      const piece = token.text.slice(a, b);
      const start = token.start + a;
      if (piece === '\n') {
        lines.push([]);
        continue;
      }
      const bad = diagnostics.some((d) => start < d.end && start + piece.length > d.start);
      lines[lines.length - 1].push({
        type: token.type,
        text: piece,
        start,
        bad,
      });
    }
  }
  return lines;
}

/**
 * Code editor for KPI formulas and widget JSON: header (title, language, Copy, Wrap, Format), highlighted text
 * with optional line numbers, and a status bar with the first problem. Based on shadcn/ui Code Block, made
 * editable. Formulas suggest variables and functions while typing (Ctrl+Space opens the list).
 */
export function ExpressionEditor({
  language = 'formula',
  value: valueProp,
  defaultValue = '',
  onValueChange,
  title,
  label,
  variables,
  functions = defaultFunctions,
  variableStyle = 'text',
  size = 'm',
  lineNumbers = language === 'json',
  defaultWrap = language === 'formula',
  rows = language === 'json' ? 10 : 3,
  maxRows = language === 'json' ? 20 : 6,
  placeholder,
  readOnly = false,
  disabled = false,
  error,
  validate = true,
  hint,
  actions,
  className,
}: ExpressionEditorProps) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [wrap, setWrap] = useState(defaultWrap);
  const [caret, setCaret] = useState(-1);
  const [focused, setFocused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [suggest, setSuggest] = useState<{
    start: number;
    query: string;
  } | null>(null);
  const [active, setActive] = useState(0);
  const [menuAt, setMenuAt] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  } | null>(null);
  // Problems are checked after a short pause in typing, so half-typed text isn't flagged at every key.
  const [checked, setChecked] = useState(value);
  const field = useRef<HTMLTextAreaElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const { ref: scroller, shades, update: updateShades } = useScrollShades('y');
  const marker = useRef<HTMLSpanElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const tabLeaves = useRef(false);
  // Caret to restore after an edit made without the browser's insertText, applied once the new text renders.
  const pendingCaret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = field.current;
    if (el && pendingCaret.current !== null) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
      setCaret(pendingCaret.current);
      pendingCaret.current = null;
    }
  });
  const id = useId();
  const listId = `${id}-list`;
  const statusId = `${id}-status`;

  useEffect(() => {
    if (checked === value) return;
    const t = setTimeout(() => setChecked(value), 400);
    return () => clearTimeout(t);
  }, [value, checked]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const showStatus = !readOnly && !disabled && (validate || Boolean(error));
  // The status bar shows the last check while typing; marks in the text wait for the next check, as positions move.
  const checkedDiagnostics = useMemo(() => {
    if (!validate || readOnly) return [];
    return language === 'json' ? checkJson(checked) : checkFormula(checked, variables, functions);
  }, [validate, readOnly, checked, language, variables, functions]);
  const pending = checked !== value;
  const diagnostics = pending ? [] : checkedDiagnostics;

  const caretAt = focused ? caret : -1;
  const anchorAt = suggest ? suggest.start : -1;
  const lines = useMemo(
    () => buildLines(value, language, functions, disabled ? [] : diagnostics, [caretAt, anchorAt]),
    [value, language, functions, diagnostics, disabled, caretAt, anchorAt],
  );
  const badLines = new Set(diagnostics.map((d) => d.line));
  const knownVariables = useMemo(() => new Set(variables?.map((v) => v.reference)), [variables]);

  const suggestions =
    suggest && variables && language === 'formula' ? findSuggestions(suggest.query, variables, functions) : [];
  const menuOpen = suggestions.length > 0;

  const setValue = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };

  // Keep the caret in view inside the scrolling area, clear of the line number gutter.
  useLayoutEffect(() => {
    const m = marker.current;
    const sc = scroller.current;
    if (!m || !sc || !focused) return;
    const mr = m.getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    const line = mr.height || 20;
    const gutter = lineNumbers ? (sc.querySelector('[data-gutter]')?.getBoundingClientRect().width ?? 0) : 0;
    if (mr.bottom > sr.bottom - line / 2) sc.scrollTop += mr.bottom - sr.bottom + line / 2;
    else if (mr.top < sr.top + line / 2) sc.scrollTop -= sr.top + line / 2 - mr.top;
    if (mr.right > sr.right - line) sc.scrollLeft += mr.right - sr.right + line;
    else if (mr.left < sr.left + gutter + line) sc.scrollLeft -= sr.left + gutter + line - mr.left;
  }, [caret, focused, value, lineNumbers]);

  // Suggestions open under the start of the word (above it when there is no room below), in document.body so
  // a scrolling panel doesn't clip them, and follow the word while the page scrolls.
  useLayoutEffect(() => {
    if (!menuOpen) {
      setMenuAt(null);
      return;
    }
    const place = () => {
      const a = anchor.current;
      if (!a) return;
      const r = a.getBoundingClientRect();
      const below = window.innerHeight - r.bottom;
      setMenuAt(
        below < 280 && r.top > below
          ? { bottom: window.innerHeight - r.top, left: r.left }
          : { top: r.bottom, left: r.left },
      );
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [menuOpen, caret, value, anchorAt]);

  // Keep the list inside the window: a word near the right edge shifts it left.
  useLayoutEffect(() => {
    if (!menuAt) return;
    const menu = document.querySelector(`[data-menu="${listId}"]`);
    const over = menu ? menu.getBoundingClientRect().right - window.innerWidth : 0;
    if (over > 0) setMenuAt({ ...menuAt, left: Math.max(0, menuAt.left - over) });
  }, [menuAt, listId]);

  /** Word before the caret, if the caret ends one and isn't inside a comment or text. */
  const syncSuggest = (text: string, at: number, force = false) => {
    if (language !== 'formula' || !variables || readOnly) return setSuggest(null);
    const before = text.slice(0, at);
    const lineStart = before.lastIndexOf('\n') + 1;
    const lineBefore = before.slice(lineStart);
    if (lineBefore.includes('//') || (lineBefore.split('"').length - 1) % 2 === 1) return setSuggest(null);
    const match = /[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]*)*$/.exec(before);
    const after = text.slice(at, at + 1);
    if (/[A-Za-z0-9_.]/.test(after)) return setSuggest(null);
    const next = match ? { start: at - match[0].length, query: match[0] } : force ? { start: at, query: '' } : null;
    if (next?.query !== suggest?.query) setActive(0);
    setSuggest(next);
  };

  /** Replaces a range with the browser's own edit, so Undo keeps working. */
  const replaceRange = (start: number, end: number, text: string, caretAt = start + text.length) => {
    const el = field.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(start, end);
    const done = typeof document.execCommand === 'function' && document.execCommand('insertText', false, text);
    if (done) {
      el.setSelectionRange(caretAt, caretAt);
      setCaret(caretAt);
    } else {
      setValue(el.value.slice(0, start) + text + el.value.slice(end));
      pendingCaret.current = caretAt;
    }
  };

  const pick = (s: Suggestion) => {
    if (!suggest) return;
    const end = field.current?.selectionEnd ?? suggest.start + suggest.query.length;
    const word = insertOf(s);
    const insert = s.kind === 'function' ? `${word}()` : word;
    replaceRange(suggest.start, end, insert, suggest.start + word.length + (s.kind === 'function' ? 1 : 0));
    setSuggest(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (menuOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setActive((i) => (i + step + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        pick(suggestions[active]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSuggest(null);
        return;
      }
    }
    if (e.key === ' ' && (e.ctrlKey || e.metaKey) && language === 'formula') {
      e.preventDefault();
      syncSuggest(el.value, el.selectionEnd, true);
      return;
    }
    if (readOnly) return;
    // Escape, then Tab, moves focus on: Tab alone indents JSON.
    if (e.key === 'Escape') {
      tabLeaves.current = true;
      return;
    }
    const leave = tabLeaves.current;
    tabLeaves.current = false;
    if (language !== 'json') return;
    const { selectionStart: start, selectionEnd: end, value: text } = el;
    if (e.key === 'Tab' && !e.shiftKey && !leave) {
      e.preventDefault();
      replaceRange(start, end, '  ');
      return;
    }
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      const indent = /^ */.exec(text.slice(lineStart))![0];
      const before = text.slice(lineStart, start).trimEnd().slice(-1);
      const after = text.slice(end).trimStart().charAt(0);
      if (before === '{' || before === '[') {
        const inner = `\n${indent}  `;
        const closes = (before === '{' && after === '}') || (before === '[' && after === ']');
        replaceRange(start, end, closes ? `${inner}\n${indent}` : inner, start + inner.length);
      } else {
        replaceRange(start, end, `\n${indent}`);
      }
    }
  };

  const copy = () => {
    void navigator.clipboard?.writeText(value).then(() => setCopied(true));
  };

  const valid = checkedDiagnostics.length === 0 && checked.trim().length > 0 && !error;
  const jsonValid = language === 'json' && checkJson(value).length === 0;
  const first = checkedDiagnostics[0];
  const frameError = Boolean(error) || checkedDiagnostics.length > 0;
  const gutterWidth = 'w-10';

  const gutterBg = (bad: boolean) =>
    disabled ? 'bg-surface-disabled' : bad ? 'bg-surface-danger' : 'bg-surface-muted';
  // Frame stroke by state, as `Input`, on a `surface-muted` fill.
  const frameState = disabled
    ? 'cursor-not-allowed border-line-disabled bg-surface-disabled'
    : frameError
      ? 'border-line-danger bg-surface-muted'
      : 'border-line bg-surface-muted hover:not-focus-within:border-line-strong focus-within:border-line-accent';
  const segmentClass = (s: Segment) => {
    if (disabled) return undefined;
    const pill = s.type === 'variable' && variableStyle === 'pill' && (!variables || knownVariables.has(s.text));
    return clsx(
      pill ? 'rounded-xs bg-accent-muted text-on-accent-muted box-decoration-clone' : tokenColors[s.type],
      s.bad && errorMark,
    );
  };

  // Zero-width spans at the caret (keeps it in view) and at the start of the suggested word (places the list).
  const marks = (at: number) => (
    <>
      {at === caretAt && <span ref={marker} />}
      {at === anchorAt && <span ref={anchor} />}
    </>
  );

  let offset = 0;

  return (
    <Field label={label} labelSize="s" htmlFor={id} className={className}>
      <div
        ref={root}
        data-slot="expression-editor"
        className={clsx('relative flex w-full flex-col rounded-lg border transition-colors', frameState)}
      >
        <div className="flex h-height2 shrink-0 items-center gap-l pr-s pl-l">
          <div className="flex min-w-0 flex-1 items-center gap-l">
            {title && <span className="truncate text-body-s font-medium text-on-surface">{title}</span>}
            <Badge label={languageNames[language]} variant="secondary" size="xs" interactive={false} />
          </div>
          <div className="flex shrink-0 items-center gap-s">
            {actions}
            {language === 'json' && !readOnly && (
              <IconButton
                icon="sort-list"
                label="Format JSON"
                variant="ghost"
                size="s"
                disabled={disabled || !jsonValid}
                onClick={() => {
                  const el = field.current;
                  if (el) replaceRange(0, el.value.length, formatJson(value), 0);
                }}
              />
            )}
            <IconButton
              icon="return"
              label={wrap ? "Don't Wrap Lines" : 'Wrap Lines'}
              variant="ghost"
              size="s"
              aria-pressed={wrap}
              disabled={disabled}
              onClick={() => setWrap((w) => !w)}
            />
            <IconButton
              icon={copied ? 'done' : 'copy'}
              label={copied ? 'Copied' : 'Copy'}
              variant="ghost"
              size="s"
              disabled={disabled || !value}
              onClick={copy}
            />
          </div>
        </div>

        <div className="relative flex min-h-0 flex-col">
          <ScrollShade edge="top" show={shades.start} className="from-surface-muted" />
          <ScrollShade edge="bottom" show={shades.end} className="from-surface-muted" />
          <div
            ref={scroller}
            onScroll={updateShades}
            className={clsx(
              'flex flex-col overflow-auto',
              minHeights[size][rows],
              maxHeights[size][Math.max(rows, maxRows) as ExpressionEditorRows],
            )}
          >
            <div className={clsx('relative shrink-0 grow', !wrap && 'w-max min-w-full', fontClasses[size])}>
              <div aria-hidden className="pointer-events-none py-l">
                {lines.map((segments, i) => {
                  const lineNo = i + 1;
                  const bad = badLines.has(lineNo);
                  offset += segments.reduce((n, s) => n + s.text.length, 0) + 1;
                  const end = offset - 1;
                  return (
                    <div key={i} className={clsx('flex', bad && !disabled && 'bg-surface-danger')}>
                      {lineNumbers && (
                        <span
                          data-gutter
                          className={clsx(
                            'sticky left-0 z-10 shrink-0 pr-l text-right select-none',
                            gutterWidth,
                            gutterBg(bad),
                            disabled
                              ? 'text-on-surface-disabled'
                              : bad
                                ? 'text-on-surface-danger'
                                : 'text-on-surface-muted',
                          )}
                        >
                          {lineNo}
                        </span>
                      )}
                      <span
                        className={clsx(
                          'min-w-0 flex-1 px-l',
                          disabled ? 'text-on-surface-disabled' : 'text-on-surface',
                          wrap ? 'wrap-break-word whitespace-pre-wrap' : 'whitespace-pre',
                        )}
                      >
                        {segments.map((s) => (
                          <Fragment key={s.start}>
                            {marks(s.start)}
                            <span className={segmentClass(s)}>{s.text}</span>
                          </Fragment>
                        ))}
                        {marks(end)}
                        {'​'}
                      </span>
                    </div>
                  );
                })}
              </div>
              <textarea
                ref={field}
                id={id}
                value={value}
                placeholder={placeholder}
                readOnly={readOnly}
                disabled={disabled}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                wrap={wrap ? 'soft' : 'off'}
                aria-label={typeof label === 'string' ? undefined : (title ?? languageNames[language])}
                aria-invalid={frameError || undefined}
                aria-describedby={showStatus ? statusId : undefined}
                role={variables && language === 'formula' ? 'combobox' : undefined}
                aria-multiline={variables && language === 'formula' ? true : undefined}
                aria-expanded={variables && language === 'formula' ? menuOpen : undefined}
                aria-controls={menuOpen ? listId : undefined}
                aria-autocomplete={variables && language === 'formula' ? 'list' : undefined}
                aria-activedescendant={menuOpen ? `${listId}-${active}` : undefined}
                onChange={(e) => {
                  setValue(e.target.value);
                  setCaret(e.target.selectionEnd);
                  syncSuggest(e.target.value, e.target.selectionEnd);
                }}
                onSelect={(e) => {
                  const el = e.currentTarget;
                  setCaret(el.selectionEnd);
                  if (suggest) syncSuggest(el.value, el.selectionEnd);
                }}
                onFocus={(e) => {
                  setFocused(true);
                  setCaret(e.currentTarget.selectionEnd);
                }}
                onBlur={() => {
                  setFocused(false);
                  setSuggest(null);
                }}
                onKeyDown={onKeyDown}
                // The text area never scrolls itself: the area around it does, so the colored text stays aligned.
                onScroll={(e) => {
                  e.currentTarget.scrollTop = 0;
                  e.currentTarget.scrollLeft = 0;
                }}
                className={clsx(
                  'absolute inset-y-0 right-0 resize-none overflow-hidden bg-transparent px-l py-l text-transparent outline-none',
                  'caret-on-surface selection:bg-secondary-hover placeholder:text-on-surface-muted',
                  'disabled:cursor-not-allowed read-only:cursor-text',
                  lineNumbers ? 'left-10' : 'left-0',
                  wrap ? 'wrap-break-word whitespace-pre-wrap' : 'whitespace-pre',
                )}
              />
            </div>
          </div>
        </div>

        {showStatus && (
          <div
            id={statusId}
            aria-live="polite"
            className="flex min-h-height1-5 shrink-0 items-center gap-s px-l py-xs text-body-s"
          >
            {error ? (
              <>
                <Icon name="close-ring" className="shrink-0 text-on-surface-danger" />
                <span className="min-w-0 truncate text-on-surface-danger">{error}</span>
              </>
            ) : first ? (
              <>
                <Icon name="close-ring" className="shrink-0 text-on-surface-danger" />
                <span className="min-w-0 truncate text-on-surface-danger">
                  Line {first.line}: {first.message}
                </span>
                {checkedDiagnostics.length > 1 && (
                  <span className="shrink-0 text-on-surface-muted">+{checkedDiagnostics.length - 1} more</span>
                )}
              </>
            ) : valid ? (
              <>
                <Icon name="check-ring" className="shrink-0 text-on-surface-success" />
                <span className="shrink-0 text-on-surface-success">
                  Valid {language === 'json' ? 'JSON' : 'formula'}
                </span>
                {hint && <span className="min-w-0 truncate text-on-surface-muted">{hint}</span>}
              </>
            ) : (
              <span className="min-w-0 truncate text-on-surface-muted">
                {language === 'formula' && variables ? 'Type a variable name or reference, or press Ctrl+Space' : ''}
              </span>
            )}
          </div>
        )}

        {menuOpen &&
          menuAt &&
          createPortal(
            <Container
              variant="dropdown"
              size="m"
              className={clsx('fixed z-50', menuAt.top !== undefined ? 'mt-s' : 'mb-s')}
              style={menuAt}
              data-menu={listId}
            >
              <ItemGroup variant="double" id={listId} role="listbox" aria-label="Variables and functions">
                {suggestions.map((s, i) => (
                  <Item
                    key={`${s.kind}-${insertOf(s)}`}
                    as="button"
                    role="option"
                    id={`${listId}-${i}`}
                    aria-selected={i === active}
                    selected={i === active}
                    tabIndex={-1}
                    // Keep focus in the editor: pick on pointer down, before it blurs.
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pick(s);
                    }}
                  >
                    <ItemMedia variant="icon">
                      <Icon name={s.kind === 'function' ? 'code' : 'database'} />
                    </ItemMedia>
                    <ItemContent>
                      {s.kind === 'variable' ? (
                        <>
                          <ItemTitle>
                            {s.item.name}
                            {s.item.unit && <span className="text-on-surface-muted">, {s.item.unit}</span>}
                          </ItemTitle>
                          <ItemDescription className="font-mono">{s.item.reference}</ItemDescription>
                        </>
                      ) : (
                        <>
                          <ItemTitle className="font-mono">{s.item.name}</ItemTitle>
                          <ItemDescription className="font-mono">{s.item.signature}</ItemDescription>
                        </>
                      )}
                    </ItemContent>
                  </Item>
                ))}
              </ItemGroup>
            </Container>,
            document.body,
          )}
      </div>
    </Field>
  );
}
