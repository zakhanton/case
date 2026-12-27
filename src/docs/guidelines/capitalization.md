# Capitalization

Two cases cover all interface text: **Title Case** for buttons, titles and field labels, **sentence case** for everything else. The rule applies to components, stories, specs and pages.

## Title Case

Use for:

- **Button text**: `Button`, `IconButton` labels (also when a tooltip shows them), segmented and toggle buttons: "Save Changes", "Add to Portfolio".
- **Titles**: page, section, card, table, modal, side panel and popover titles, and tab labels: "Portfolio Overview", "Net Operating Income by Property".
- **Field labels**: the label over an input, a dropdown, a date picker, an editor or a group of checkboxes or radio buttons, and over a value people can only read: "Lease Start Date", "Period Aggregation". The text of one checkbox, radio button or switch is not a field label.
- **Navigation**: section titles and items of the main navigation, and group titles in its submenus, because they name sections and pages: "Budgets & Forecasts", "Partner Portal", "Move Out Reasons".

How to write it:

- Capitalize the first and last word and every major word: nouns, verbs (including "Is", "Be"), adjectives, adverbs and pronouns.
- Lowercase articles, conjunctions and prepositions of three letters or fewer unless first or last: a, an, the, and, but, or, nor, for, so, yet, as, at, by, in, of, off, on, per, to, up, via, vs. "Add to Portfolio", "Rent Roll as of Today", "What to Look For".
- Capitalize each part of a hyphenated word, except the short words above: "Year-to-Date Income", "Built-In Reports".
- After a colon, capitalize the first word: "Q3 Report: An Overview".

## Sentence Case

Use for all other text: body and descriptions, the text of checkboxes, radio buttons and switches, KPI names, placeholders, helper and error messages, badges, tooltips that explain something, items of popup menus and lists, table cells, captions and notifications. Capitalize only the first word and proper nouns: "Last updated 2 hours ago", "Select a property".

## Always

- Keep acronyms, units and names as they are written: NOI, LTV, Q3, sq ft, m², Excel.
- `text-caps` (table column headers) renders in uppercase on its own: write the source text in sentence case ("Net income") and let the style transform it. Never type text in all caps.
- No capitals for emphasis; use a weight the text style allows.

## Examples

| Text | Case | Do | Don't |
| --- | --- | --- | --- |
| Button | Title | Export to Excel | Export to excel |
| Page title | Title | Portfolio Overview | Portfolio overview |
| Modal title | Title | Edit Lease Terms | Edit lease terms |
| Tab | Title | Rent Roll | Rent roll |
| Navigation section | Title | Partner Portal | Partner portal |
| Field label | Title | Lease Start Date | Lease start date |
| Icon button tooltip | Title | Edit Asset | Edit asset |
| Tooltip with an explanation | Sentence | Income minus operating expenses | Income Minus Operating Expenses |
| Badge | Sentence | In review | In Review |
| Message | Sentence | Changes saved | Changes Saved |
