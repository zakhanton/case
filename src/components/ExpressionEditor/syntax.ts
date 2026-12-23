// Tokenizers and checks for the two ExpressionEditor languages: KPI formulas and JSON.

export type ExpressionLanguage = 'formula' | 'json';

/** A variable a formula can use: a portfolio metric or another formula. */
export interface ExpressionVariable {
  /**
   * Reference used in expressions: a namespace, a dot and a key, lowercase letters, digits and `_` only
   * (`rentroll.noi`, `operational.current_physical_occupancy`).
   */
  reference: string;
  /** Display name, sentence case ("Net operating income"). Shown in suggestions, never in the expression. */
  name: string;
  /** Unit, shown after the name in suggestions ("$", "%", "m²"). */
  unit?: string;
  /** It is another formula: its suggestion shows the formula icon (`database-1`) instead of the variable one. */
  formula?: boolean;
}

/** Shape of a reference: `namespace.key`, lowercase. */
export const referencePattern = /^[a-z_][a-z0-9_]*\.[a-z_][a-z0-9_]*$/;

/** A function a formula can call. */
export interface ExpressionFunction {
  /** Name, in capitals (`ROUND`). */
  name: string;
  /** Call shape shown in suggestions (`ROUND(value, digits)`). */
  signature: string;
}

/** Functions every formula can use. */
export const defaultFunctions: ExpressionFunction[] = [
  { name: 'ABS', signature: 'ABS(value)' },
  { name: 'AVG', signature: 'AVG(value, …)' },
  { name: 'IF', signature: 'IF(condition, then, else)' },
  { name: 'MAX', signature: 'MAX(value, …)' },
  { name: 'MIN', signature: 'MIN(value, …)' },
  { name: 'PREV', signature: 'PREV(value, periods)' },
  { name: 'ROUND', signature: 'ROUND(value, digits)' },
  { name: 'SUM', signature: 'SUM(value, …)' },
];

/** Formula words that are neither variables nor functions. */
export const formulaKeywords = ['AND', 'OR', 'NOT', 'TRUE', 'FALSE'];

export type TokenType =
  | 'space'
  | 'comment'
  | 'number'
  | 'string'
  | 'variable'
  | 'function'
  | 'keyword'
  | 'key'
  | 'operator'
  | 'punctuation'
  | 'invalid';

export interface Token {
  type: TokenType;
  text: string;
  start: number;
}

/** A problem in the text, from `start` to `end` (offsets). `line` counts from 1. */
export interface Diagnostic {
  message: string;
  start: number;
  end: number;
  line: number;
}

const formulaRules: [TokenType, RegExp][] = [
  ['space', /\s+/y],
  ['comment', /\/\/[^\n]*/y],
  ['number', /\d+(?:\.\d+)?%?|\.\d+%?/y],
  ['string', /"[^"\n]*"?/y],
  // Words and references; a reference being typed may end in its dot (`rentroll.`).
  ['variable', /[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]*)*/y],
  ['operator', /<=|>=|<>|!=|==|&&|\|\||[-+*/^=<>!]/y],
  ['punctuation', /[(),]/y],
];

const jsonRules: [TokenType, RegExp][] = [
  ['space', /\s+/y],
  ['string', /"(?:[^"\\\n]|\\.)*"?/y],
  ['number', /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y],
  ['keyword', /true|false|null/y],
  ['punctuation', /[{}[\]:,]/y],
];

function scan(text: string, rules: [TokenType, RegExp][]) {
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    let matched = false;
    for (const [type, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(text);
      if (m && m[0].length > 0) {
        tokens.push({ type, text: m[0], start: i });
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      tokens.push({ type: 'invalid', text: text[i], start: i });
      i += 1;
    }
  }
  return tokens;
}

const nextSolid = (tokens: Token[], from: number) => {
  for (let j = from; j < tokens.length; j++)
    if (tokens[j].type !== 'space' && tokens[j].type !== 'comment') return tokens[j];
  return undefined;
};

/** Splits text into colored tokens. Formula words become `function` before `(`, `keyword`, or `variable`; JSON strings before `:` become `key`. */
export function tokenize(
  text: string,
  language: ExpressionLanguage,
  functions: ExpressionFunction[] = defaultFunctions,
) {
  const tokens = scan(text, language === 'json' ? jsonRules : formulaRules);
  const fnNames = new Set(functions.map((f) => f.name));
  tokens.forEach((t, i) => {
    if (language === 'json') {
      if (t.type === 'string' && nextSolid(tokens, i + 1)?.text === ':') t.type = 'key';
      return;
    }
    if (t.type !== 'variable' || t.text.includes('.')) return;
    const upper = t.text.toUpperCase();
    if (formulaKeywords.includes(upper)) t.type = 'keyword';
    else if (fnNames.has(upper) || nextSolid(tokens, i + 1)?.text === '(') t.type = 'function';
  });
  return tokens;
}

export const lineOf = (text: string, offset: number) => text.slice(0, offset).split('\n').length;

const diag = (text: string, message: string, start: number, end = start + 1): Diagnostic => ({
  message,
  start,
  end: Math.max(end, start + 1),
  line: lineOf(text, start),
});

const unary = new Set(['-', '+', '!', 'NOT']);
/** AND, OR and NOT are colored as keywords but checked as operators. */
const isOperator = (t: Token) =>
  t.type === 'operator' || (t.type === 'keyword' && ['AND', 'OR', 'NOT'].includes(t.text.toUpperCase()));
const isValue = (t: Token) =>
  t.type === 'number' ||
  t.type === 'string' ||
  t.type === 'variable' ||
  (t.type === 'keyword' && !isOperator(t)) ||
  t.text === ')';
const isUnary = (t: Token) => unary.has(t.text.toUpperCase());

/** Why a word isn't a known reference: wrong shape first, then not in the list. */
function unknownReference(word: string, known: Set<string> | undefined) {
  if (!word.includes('.')) return `${word} is not a reference: use namespace.key, e.g. rentroll.noi`;
  if (word !== word.toLowerCase()) {
    const lower = word.toLowerCase();
    return known?.has(lower) ? `References are lowercase: ${lower}` : `References are lowercase: ${word}`;
  }
  if (!referencePattern.test(word)) return `Incomplete reference ${word}`;
  return `Unknown variable ${word}`;
}

/**
 * Checks a formula: unknown characters, references (their shape, and that they exist when `variables` is given),
 * functions, brackets,
 * and missing values or operators. Returns every problem found, in text order.
 */
export function checkFormula(
  text: string,
  variables: ExpressionVariable[] | undefined,
  functions: ExpressionFunction[] = defaultFunctions,
): Diagnostic[] {
  const tokens = tokenize(text, 'formula', functions).filter((t) => t.type !== 'space' && t.type !== 'comment');
  const out: Diagnostic[] = [];
  const known = variables ? new Set(variables.map((v) => v.reference)) : undefined;
  const fnNames = new Set(functions.map((f) => f.name));
  const open: Token[] = [];
  let prev: Token | undefined;

  for (const t of tokens) {
    const end = t.start + t.text.length;
    if (t.type === 'invalid') out.push(diag(text, `Unexpected character "${t.text}"`, t.start));
    if (t.type === 'string' && (t.text.length < 2 || !t.text.endsWith('"')))
      out.push(diag(text, 'Text is missing its closing quote', t.start, end));
    if (t.type === 'variable' && (known ? !known.has(t.text) : !referencePattern.test(t.text)))
      out.push(diag(text, unknownReference(t.text, known), t.start, end));
    if (t.type === 'function' && !fnNames.has(t.text)) out.push(diag(text, `Unknown function ${t.text}`, t.start, end));
    if (t.text === '(') open.push(t);
    if (t.text === ')') {
      if (open.length) open.pop();
      else out.push(diag(text, 'Closing bracket without an opening one', t.start));
    }
    if (prev) {
      const valueThenValue = isValue(prev) && (isValue(t) || t.type === 'function' || t.text === '(') && t.text !== ')';
      if (valueThenValue) out.push(diag(text, `Missing operator between ${prev.text} and ${t.text}`, t.start, end));
      const opThenOp = isOperator(prev) && isOperator(t) && !isUnary(t);
      if (opThenOp) out.push(diag(text, `Missing value between ${prev.text} and ${t.text}`, t.start, end));
      if ((prev.text === '(' || prev.text === ',') && (t.text === ',' || (isOperator(t) && !isUnary(t))))
        out.push(diag(text, `Missing value before ${t.text}`, t.start, end));
      if ((isOperator(prev) || prev.text === ',') && t.text === ')')
        out.push(diag(text, `Missing value after ${prev.text}`, prev.start));
    } else if (isOperator(t) && !isUnary(t)) {
      out.push(diag(text, `Formula starts with ${t.text}`, t.start, end));
    }
    prev = t;
  }
  for (const t of open) out.push(diag(text, 'Opening bracket is never closed', t.start));
  if (prev && isOperator(prev)) out.push(diag(text, `Formula ends with ${prev.text}`, prev.start));
  return out.sort((a, b) => a.start - b.start);
}

/** Checks JSON with the browser's parser and turns its message into one problem with a position. */
export function checkJson(text: string): Diagnostic[] {
  if (!text.trim()) return [];
  try {
    JSON.parse(text);
    return [];
  } catch (e) {
    const raw = e instanceof Error ? e.message : String(e);
    let offset = text.length - 1;
    const pos = /position (\d+)/.exec(raw);
    const lc = /line (\d+) column (\d+)/.exec(raw);
    if (pos) offset = Number(pos[1]);
    else if (lc) {
      const lines = text.split('\n');
      offset = lines.slice(0, Number(lc[1]) - 1).reduce((n, l) => n + l.length + 1, 0) + Number(lc[2]) - 1;
    }
    offset = Math.min(Math.max(offset, 0), Math.max(text.length - 1, 0));
    let message = raw
      .replace(/^JSON\.parse: /, '')
      .replace(/ in JSON at position.*$/, '')
      .replace(/ at line \d+ column \d+ of the JSON data$/, '')
      .replace(/, ".*" is not valid JSON$/s, '');
    message = message.charAt(0).toUpperCase() + message.slice(1);
    return [diag(text, message, offset)];
  }
}

/** Pretty-prints valid JSON with 2-space indents. Returns the text unchanged when it doesn't parse. */
export function formatJson(text: string) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
