# Expression Editor

A code editor for two jobs:

- **Formulas**: KPI formulas on the Formulas & Variables page, built from variable references and functions (`operational.egi - (operational.opex - operational.recoverable_opex)`). Alert thresholds are formulas that compare (`… > 10`).
- **JSON**: widget configurations, edited by customer success and advanced clients.

Based on shadcn/ui Code Block (header, title, copy button, line numbers, wrapping, highlighted lines), made editable, with suggestions and checks.

## When to Use

- Formulas, and JSON configurations of widgets.
- Use `TextArea` instead for any other text.

## Anatomy

1. **Header** (always): title (optional), language badge, actions.
2. **Code area**: colored text, optional line number gutter. Scrolls between `rows` and `maxRows` lines; while it scrolls, `surface-muted` scroll shades (as in `Container`) mark the top and bottom edges, since there are no strokes.
3. **Status bar** (editable editors only): the first problem, or "Valid formula" / "Valid JSON" and a hint.
4. **Suggestions** (formulas with `variables`): a dropdown under the word being typed.

## Frame

|            |                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| Background | `surface-muted`, the whole frame (header, code, status bar), with no strokes between them                         |
| Stroke     | None, in any state: the fill is the frame. Problems show in the text and the status bar; focus shows as the caret |
| Radius     | `rounded-lg`                                                                                                      |
| Width      | Fills its parent                                                                                                  |

## Header

|            |                                                                                                                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Height     | `h-height2` (32px)                                                                                                                                                                                                |
| Background | None: on the frame fill, no bottom stroke                                                                                                                                                                         |
| Padding    | `pl-l pr-s`, `gap-l`                                                                                                                                                                                              |
| Title      | `title`, `text-body-s font-medium`, `on-surface`, Title Case, truncates                                                                                                                                           |
| Language   | `secondary` `Badge`, size `xs`, static: "Formula" or "JSON"                                                                                                                                                       |
| Actions    | `ghost` `IconButton`s, size `s`, `gap-s`: your `actions`, then Format JSON (`sort-list`, JSON only, off while the JSON is invalid), Wrap Lines (`return`), Copy (`copy`, shows `done` and "Copied" for 2 seconds) |

In a form, give the editor a `label` (shown above it like an `Input` label, `s` size) and leave out `title`. Label it "Expression", not "Formula" or "JSON": the badge already names the language.

## Code

|              |                                                                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text style   | `m`: Code M (`text-code-m`, 14/20). `s`: Code S (`text-code-s`, 12/16). Noto Sans Mono, regular                                                     |
| Padding      | `px-l py-l`                                                                                                                                         |
| Line numbers | `w-10` gutter, right aligned, `on-surface-muted` on `surface-muted`, stays in place while scrolling sideways. Default on for JSON, off for formulas |
| Wrapping     | Default on for formulas, off for JSON (scrolls sideways)                                                                                            |
| Height       | At least `rows` lines (default 3 formula, 10 JSON), scrolls after `maxRows` (default 6 formula, 20 JSON)                                            |
| Selection    | `secondary-hover` (translucent, so the colors show through)                                                                                         |

**Code M and Code S are only for this component**, and only for the code itself. The label, bar, status and suggestions, and references anywhere else (items, settings, tables), use the Noto Sans text styles.

### Colors

Only existing text tokens; there are no code-only colors.

| Token                | Formula                                | JSON                     |
| -------------------- | -------------------------------------- | ------------------------ |
| `on-surface-accent`  | References (`rentroll.noi`)            |                          |
| `on-discovery-muted` | Functions (`ROUND`)                    |                          |
| `on-accent-muted`    |                                        | Keys (`"title"`)         |
| `on-warning-muted`   | Text (`"office"`)                      | String values            |
| `on-success-muted`   | Numbers (`100`, `10%`)                 | Numbers                  |
| `on-danger-muted`    | `AND`, `OR`, `NOT`, `TRUE`, `FALSE`    | `true`, `false`, `null`  |
| `on-surface`         | Operators (`+ - * / ^ = <> < > <= >=`) |                          |
| `on-surface-muted`   | Brackets, commas, `//` comments        | Brackets, commas, colons |

### Variable look

Two options, pick one:

- **A, `text`** (default): references are colored text.
- **B, `pill`**: references in `on-accent-muted` on an `accent-muted` background, `rounded-xs`. Only known references get the background.

## Formula language

- Variables and other formulas are used by **reference**, never by name: a namespace, a dot and a key, lowercase letters, digits and `_` only (`rentroll.noi`, `operational.current_physical_occupancy`, `operational.avg_rent_per_unit`). Each also has a display name ("Net operating income"), shown only in suggestions.
- Only references in `variables` are allowed; others are "Unknown variable". A word without a namespace, capitals, or a reference ending in its dot get their own message. Without `variables`, only the shape is checked.
- Functions, in capitals: `ABS`, `AVG`, `IF`, `MAX`, `MIN`, `PREV` (value some periods back), `ROUND`, `SUM`, or your own `functions`.
- Operators: `+ - * / ^`, comparisons `= <> != < > <= >=`, `AND`, `OR`, `NOT`. Numbers can end in `%`.
- A formula can span lines; `//` starts a comment to the end of the line.

## Suggestions

Formulas with `variables` suggest while a word is typed, or on Ctrl+Space:

- A `dropdown` `Container`, size `m`, under the start of the word (above it near the bottom of the window), with `double` `Item`s and an `icon` media tile:
  - Variable (`database`) or another formula (`database-1`, with `formula` set): display name and unit, then the reference, in the item's own text styles.
  - Function (`code`): name, then call shape, in the item's own text styles.
- Variables first, matched by the start of the reference (`rentroll.` lists a namespace), its key (`noi`), a part after `_` (`occupancy`) or a word of the name (`net`); then functions by name. At most 6.
- Picking inserts the reference, never the name.
- Up and Down move, Enter or Tab inserts, Escape closes. A function is inserted with `()` and the caret between them.

## Problems

Checked 400ms after typing stops, so half-typed text isn't flagged at every key.

- The problem is underlined (wavy, `line-danger`), its line is `surface-danger`, its line number `on-surface-danger`.
- The status bar shows `close-ring` and "Line N: message" in `on-surface-danger`, plus "+N more" when there are others.
- Formula checks: unknown characters, variables and functions, brackets, missing values or operators, a formula that starts or ends with an operator, unclosed text.
- JSON: the browser's parser message and the position it points at.
- `error` shows a problem from outside the editor (e.g. the server) instead of the editor's own check.

## Status Bar

|        |                                                                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Height | At least `h-height1-5` (24px), `px-l`, no top stroke                                                                                |
| Text   | `text-body-s`                                                                                                                       |
| Valid  | `check-ring` and "Valid formula" / "Valid JSON" in `on-surface-success`, then `hint` in `on-surface-muted` (e.g. "Q4 2026: $1.58M") |
| Empty  | "Type a variable name or reference, or press Ctrl+Space" (formulas with variables)                                                  |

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
| Default, hover, focus | No change to the frame; focus shows the caret                              |
| Problem               | See Problems                                                               |
| Read-only             | Can be selected and copied; no status bar, no Format JSON                  |
| Disabled              | `surface-disabled`, all text `on-surface-disabled`, no colors, actions off |

## Rules

- Use it for formulas and JSON only; plain multi-line text is a `TextArea`.
- Header title and label Title Case; placeholder, hint and messages sentence case.
- Hints give the formula's result for a named period ("Q4 2026: $1.58M"), not an explanation.
- Don't hide the status bar on editable editors: it is where problems are explained.
