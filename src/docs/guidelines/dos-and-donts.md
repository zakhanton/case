# Do's and Don'ts

The mistakes that are easiest to make, side by side. The component specs have the full rules. **Lint** marks what `npm run lint:ui` finds by itself; the rest needs a person or the review agent.

## Tokens

| Do | Don't | Lint |
| --- | --- | --- |
| `bg-surface-muted`, `text-on-surface` | `bg-gray-100`, `#33363F`, `bg-cs-blue-050` | Yes |
| `p-l`, `gap-xl`, `w-width23` | `p-[13px]`, `style={{ padding: 13 }}` | Yes |
| `text-body-m font-medium` | `text-sm`, `font-mono` | Yes |
| Add a missing value as a token first | Use the nearest value and move on | No |

## Components

| Do | Don't | Lint |
| --- | --- | --- |
| Compose pages from library components | A `<button>`, `<table>` or `<img>` in a page | Yes |
| Floating content in a `Container` | A `div` with its own border, radius and shadow | No |
| `PanelHeader`, `PopupHeader`, `ModalFooter` | A header or footer built by hand | No |
| One `ItemGroup` variant per list | `single` and `double` items mixed | No |

## Actions

| Do | Don't | Lint |
| --- | --- | --- |
| One `primary` button per view | Save and Export both `primary` | No |
| "Delete Property" | "OK", "Yes", "Submit" | No |
| Up to 3 actions in a header, the rest in More | A row of 6 buttons | No |
| `danger` only for what destroys something | `danger` to draw attention | No |

## Color and Icons

| Do | Don't | Lint |
| --- | --- | --- |
| Status badges in `-muted` colors | A `success` badge for "Leased" | No |
| Status in words, with color as support | A red dot with no text | No |
| Regular icons, 2px stroke | `user-fill`, `map` (it is light: use `map-1`) | Yes |
| The same icon for the same meaning everywhere | A funnel here and sliders there for Filter | No |

## Text

| Do | Don't | Lint |
| --- | --- | --- |
| Buttons, titles, field labels: "Lease Start Date" | "Lease start date" | Yes |
| Everything else: "Search by asset" | "Search By Asset Name" | Partly |
| "Report could not be exported" | "Oops! Something went wrong" | Yes |
| 12/15/2026 in fields and text, Dec 15, 2026 in table cells | 15.12.2026, Dec 5, 2026 | No |
| Money as $17.6M on a KPI card | $17,600,000 on a KPI card | No |

## Layout

| Do | Don't | Lint |
| --- | --- | --- |
| Rows that open with a click and with the keyboard | A row only a mouse can open | No |
| Start from a template | A new page layout in a page file | No |
| Rearrange on narrow screens: stack, wrap, scroll a table | Hide columns or actions on a phone | No |
| A skeleton shaped like the content | A spinner in the middle of the page | No |
| An `Empty` with a next step | A blank table | No |
| A toast only where the flow asks for it | A toast after every save | No |
