# MultiSelect

A form field that holds several picks from a list: tags, people, email recipients. Each pick is a removable badge; a button opens the list.

## When to Use

- A field in a form or settings card where people can pick any number of options, and the options are many or can grow.
- Use a `CheckboxGroup` instead for a few fixed options that fit on the page, a `SelectInput` to pick one option, and a `FilterBadge` for filters in a page header (they are applied, not saved).

## Structure

1. Label (`label`): the `Label` component, size `s`, Title Case.
2. Row, at least `h-height2` high, wrapping with `gap-s`:
   - a `secondary` size `s` `Badge` per pick with a trailing `close-round` icon; clicking it removes the pick,
   - with `allLabels`, one badge ("All assets") for a group that is picked as a whole,
   - with `limit`, a `ghost` badge after that many ("8 more"); it opens the list. Set it where people can pick more than about 5,
   - the add button (`addLabel`): size `s` `outline` `Button` with a leading `add-round` icon.
3. Error caption (`error`, optional): under the row, Caption text style, `on-surface-danger`.

## List

- Opens `s` under the row in a `dropdown` `Container`, or above it when it doesn't fit under it (`FloatingPopup`). It stays in place while badges come and go.
- `PopupHeader` with the label, then a size `s` search field when `search` is set. Use it for more than 8 options.
- A checkbox `Item` per option. Options with a `description` are double items, others single items. The container is size `m` (`width23`) with descriptions or icons, else size `s` (`width15`).
- `icon` or `person` (an `Avatar` with initials) comes before the text. Give the same kind of media to every option of a list.
- Options with a `group` are listed under an `ItemGroupLabel`, groups split by an `ItemSeparator`. With `allLabels` a group starts with an item for all of it ("All assets"): checked while everything in the group is, indeterminate while some of it is. A search hides it.
- "No matches" when the search finds nothing.

## States

| State | Look |
| --- | --- |
| Empty | Only the add button |
| Filled | A badge per pick, in the order they were picked, then the add button |
| Error (`error`) | The caption under the row; the add button is `aria-invalid`, so a form can move the focus to it |
| Disabled (`disabled`) | Badges and button in their disabled colors; nothing opens |

## Behavior

- Checking an option adds its badge right away, unchecking removes it. There is no Apply: the form around the field saves.
- On open, focus goes to the search field, or to the first option. Up and Down move through the list, Space checks an option.
- Escape closes the list and returns focus to the add button; a click outside closes it.
- After a badge is removed, focus goes to the add button.

## Rules

- The add button names one thing: "Add Tag", "Add Person", not "Add" or "Add Tags".
- Labels are Title Case ("Email Recipients"); options keep their own names.
- When at least one pick is needed, show `error` ("Select at least one person") once people try to save, not while the field is still new.
