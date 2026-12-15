# Expression Editor

A code editor for two jobs:

- **Formulas**: KPI formulas on the Formulas & Variables page, built from portfolio variables and functions (`EGI - (OPEX - RECOVERABLE_OPEX)`). Alert thresholds are formulas that compare (`… > 10`).
- **JSON**: widget configurations, edited by customer success and advanced clients.

Based on shadcn/ui Code Block (header, title, copy button, line numbers, wrapping, highlighted lines), made editable, with suggestions and checks.

## Anatomy

1. **Header** (always): title (optional), language badge, actions.
2. **Code area**: colored text, optional line number gutter. Scrolls between `rows` and `maxRows` lines.
3. **Status bar** (editable editors only): the first problem, or "Valid formula" / "Valid JSON" and a hint.
4. **Suggestions** (formulas with `variables`): a dropdown under the caret.

## Frame

|            |                                                                                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Background | `surface`                                                                                                                                       |
| Stroke     | 1px, states as `Input`: `line`, hover `line-strong`, focus `line-accent`, problem `line-danger`, disabled `line-disabled` on `surface-disabled` |
| Radius     | `rounded-lg`                                                                                                                                    |
| Width      | Fills its parent                                                                                                                                |

## Header

|            |                                                                                                                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Height     | `h-height2` (32px)                                                                                                                                                                                                |
| Background | `surface-muted`, 1px `line` bottom stroke                                                                                                                                                                         |
| Padding    | `pl-l pr-s`, `gap-l`                                                                                                                                                                                              |
| Title      | `title`, `text-body-s font-medium`, `on-surface`, Title Case, truncates                                                                                                                                           |
| Language   | `secondary` `Badge`, size `xs`, static: "Formula" or "JSON"                                                                                                                                                       |
| Actions    | `ghost` `IconButton`s, size `s`, `gap-s`: your `actions`, then Format JSON (`sort-list`, JSON only, off while the JSON is invalid), Wrap Lines (`return`), Copy (`copy`, shows `done` and "Copied" for 2 seconds) |

In a form, give the editor a `label` (shown above it like an `Input` label, `s` size) and leave out `title`.

## Code

|              |                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Font         | Noto Sans Mono (`font-mono`)                                                                                                     |
| Text style   | `m`: Body M (14/20). `s`: Body S (12/16)                                                                                         |
| Padding      | `px-l py-l`                                                                                                                      |
| Line numbers | `w-10` gutter, right aligned, `on-surface-muted`, stays in place while scrolling sideways. Default on for JSON, off for formulas |
| Wrapping     | Default on for formulas, off for JSON (scrolls sideways)                                                                         |
| Height       | At least `rows` lines (default 3 formula, 10 JSON), scrolls after `maxRows` (default 6 formula, 20 JSON)                         |
| Selection    | `code-selection`                                                                                                                 |

### Colors

| Token              | Formula                                | JSON                     |
| ------------------ | -------------------------------------- | ------------------------ |
| `on-code-variable` | Variables (`NOI`)                      |                          |
| `on-code-function` | Functions (`ROUND`)                    |                          |
| `on-code-key`      |                                        | Keys (`"title"`)         |
| `on-code-string`   | Text (`"office"`)                      | String values            |
| `on-code-number`   | Numbers (`100`, `10%`)                 | Numbers                  |
| `on-code-keyword`  | `AND`, `OR`, `NOT`, `TRUE`, `FALSE`    | `true`, `false`, `null`  |
| `on-surface`       | Operators (`+ - * / ^ = <> < > <= >=`) |                          |
| `on-surface-muted` | Brackets, commas, `//` comments        | Brackets, commas, colons |

### Variable look

Two options, pick one:

- **A, `text`** (default): variables are colored text.
- **B, `pill`**: variables are colored text on an `accent-muted` background, `rounded-xs`. Only known variables get the background.

## Formula language

- Variables: capitals, digits and `_` (`VACANCY_LOSS`). Only the ones in `variables` are allowed; others are "Unknown variable".
- Functions: `ABS`, `AVG`, `IF`, `MAX`, `MIN`, `PREV` (value some periods back), `ROUND`, `SUM`, or your own `functions`.
- Operators: `+ - * / ^`, comparisons `= <> != < > <= >=`, `AND`, `OR`, `NOT`. Numbers can end in `%`.
- A formula can span lines; `//` starts a comment to the end of the line.

## Suggestions

Formulas with `variables` suggest while a name is typed, or on Ctrl+Space:

- A `dropdown` `Container`, size `m`, under the caret, with `double` `Item`s: an `icon` media tile (`database` for variables, `code` for functions), the name in `font-mono`, and the label and unit or the function's call shape.
- Variables first (matching the start of the name, a part after `_`, or a word of the label), then functions. At most 6.
- Up and Down move, Enter or Tab inserts, Escape closes. A function is inserted with `()` and the caret between them.

## Problems

Checked 400ms after typing stops, so half-typed text isn't flagged at every key.

- The problem is underlined (wavy, `line-danger`), its line is `surface-danger`, its line number `on-surface-danger`, the frame stroke `line-danger`.
- The status bar shows `close-ring` and "Line N: message" in `on-surface-danger`, plus "+N more" when there are others.
- Formula checks: unknown characters, variables and functions, brackets, missing values or operators, a formula that starts or ends with an operator, unclosed text.
- JSON: the browser's parser message and the position it points at.
- `error` shows a problem from outside the editor (e.g. the server) instead of the editor's own check.

## Status Bar

|        |                                                                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Height | At least `h-height1-5` (24px), `px-l`, 1px `line` top stroke                                                                        |
| Text   | `text-body-s`                                                                                                                       |
| Valid  | `check-ring` and "Valid formula" / "Valid JSON" in `on-surface-success`, then `hint` in `on-surface-muted` (e.g. "Q4 2026: €1.58M") |
| Empty  | "Type a variable name or press Ctrl+Space" (formulas with variables)                                                                |

Read-only editors have no status bar.

## Keyboard

| Key        | Formula                                  | JSON                                                        |
| ---------- | ---------------------------------------- | ----------------------------------------------------------- |
| Enter      | New line (or inserts the suggestion)     | New line, keeps the indent; after `{` or `[` indents 2 more |
| Tab        | Inserts the suggestion, else moves focus | Indents 2 spaces                                            |
| Escape     | Closes suggestions                       | Then Tab moves focus on                                     |
| Ctrl+Space | Opens suggestions                        |                                                             |

Undo works for typing, suggestions and Format JSON.

## States

| State                 | Look                                                                       |
| --------------------- | -------------------------------------------------------------------------- |
| Default, hover, focus | Frame stroke as `Input`                                                    |
| Problem               | See Problems                                                               |
| Read-only             | Can be selected and copied; no status bar, no Format JSON                  |
| Disabled              | `surface-disabled`, all text `on-surface-disabled`, no colors, actions off |

## Rules

- Use it for formulas and JSON only; plain multi-line text is a `TextArea`.
- Header title Title Case; label, placeholder, hint and messages sentence case.
- Hints give the formula's result for a named period ("Q4 2026: €1.58M"), not an explanation.
- Don't hide the status bar on editable editors: it is where problems are explained.
