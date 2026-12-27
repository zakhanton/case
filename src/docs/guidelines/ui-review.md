# UI Review

What to check on a new screen, flow or component before it is published. People and the review agent (`.claude/agents/ui-review.md`) use the same list.

## Before the Review

Run `npm run lint:ui` and `npm run typecheck`. They find hardcoded values, colors and text styles that are not ours, irregular icons, most capitalization mistakes, vague error messages, raw HTML in pages and missing spec sections. The review is for the rest.

## Checklist

1. **Right template.** The page starts from the template its content needs and follows the template's Layout and Rules.
2. **Right components.** Each part is the component Choosing Components names for that job. Nothing is rebuilt by hand.
3. **Component rules.** Every component used follows the Rules in its spec: variants, sizes, number of actions, headers and footers.
4. **Hierarchy.** One `primary` action per view. Titles, spacing and order show what matters most.
5. **Every state.** Loading, empty, no results, error, disabled, one item, very many items, very long names. For a template, one example of each state is enough, not one per example page.
6. **Narrow screens.** At 1440, 1024, 768 and 390px nothing is hidden, overlapping or cut off (except text a spec lets truncate), and the page itself does not scroll sideways.
7. **Text.** Capitalization, and error messages that say what happened and what to do. The same thing has the same name everywhere.
8. **Accessibility.** Everything works with the keyboard, focus is visible, icon buttons have a `label`, fields have a label, and nothing is told by color alone.
9. **Data formats.** Dates as in Dates (`dates.md`), compact money and one decimal for percentages on KPI cards (`KpiCard` spec), numbers right aligned in tables (`Table` spec). Where a spec sets its own format, follow the spec.
10. **Specs in sync.** A changed component has its spec and stories changed in the same commit.

## Severity

| Level | Meaning | Examples |
| --- | --- | --- |
| Must fix | Breaks a written rule, or people cannot finish the task | Two primary buttons, an action missing on a phone, an action the keyboard cannot reach, no error state |
| Should fix | Works, but is harder to use or not consistent | A list where a table compares better, a vague empty state, focus lost after a popup closes |
| Question | No rule covers it, or two rules disagree | A new pattern that may belong in the library |

Every finding names the place, the rule it breaks (file and section) and the fix. Taste without a rule behind it is a Question, never a Must fix. When a question gets an answer, write the answer into the guideline or spec, so it is not asked again.
