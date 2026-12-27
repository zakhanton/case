# Label

Text above a form control: above an `Input` or `SelectInput`, or above a group of checkboxes or radio buttons. Always placed above, never beside.

## When to Use

- Above a control or value that has no label of its own. `Input`, `SelectInput`, `TextArea`, `DatePicker`, `CheckboxGroup` and `RadioGroup` already show one.
- Not as a heading of a section or card: use a text style.

## Sizes

Named after the text style they use. Both are medium weight (500), `on-surface` color.

| Size | Text style | Use with |
| --- | --- | --- |
| `s` (default) | Body S, medium | `s` and `m` inputs, groups of checkboxes and radio buttons |
| `m` | Body M, medium | `l` inputs |

Inputs pick the size themselves from their own `size` (`l` → `m`, others → `s`). Pass `labelSize` to a group only when asked.

## Placement

- **Above an input**: pass `label` to `Input` or `SelectInput`. Gap to the input: `gap-s`.
- **Above a group**: pass `label` to `CheckboxGroup` or `RadioGroup`, which render it as the `legend` of a `fieldset`. Gap to the first option: `mb-s`.
- **On its own**: `<Label htmlFor="id">` for a `label`, `as="legend"` inside a `fieldset`.

## Rules

- Title Case: "Lease Start Date", not "Lease start date".
- No colon at the end.
