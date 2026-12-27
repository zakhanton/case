# AlertStation

The Alert Station, from end to end: people set thresholds for formulas and variables, get a notification in the Inbox when a value crosses one, and review it in a dashboard they pick or on the Alert Station's own dashboard.

## When to Use

- The `Alert Station` item of the main menu, and the pages its notifications open.
- As the example for other flows that start in the Inbox: a notification asks where to open its subject only when there is more than one place.
- Not for a problem with a form or an import: those are an `error` or an `Alert` where they happen (see Error Messages).

## Terms

| Term | Meaning |
| --- | --- |
| Alert | What people set up: a formula or variable, the objects it is checked for, its thresholds, where to review it and who is notified. It is on or paused. |
| Threshold | A limit with a condition and a level: "Below 90%, Critical" (`ThresholdBuilder`). |
| Triggered alert | One object whose value is past a threshold of an active alert. An alert for 14 assets can be triggered 14 times. |
| Reviewed | Someone has looked at a triggered alert. It stays past the threshold until the value is back to normal. A review is for one crossing: when the value reaches the other level, or crosses again later, the alert is New again. |

## Screens

| Screen | Built with | What people do |
| --- | --- | --- |
| Alert Station | `DashboardPage` | See how many alerts are triggered, which ones and where; open one |
| Triggered alert | `Container` `drawer` in the page's `panel` | See the value, the threshold and 12 months of history; review it, or open it in a dashboard |
| Alerts (setup) | `EditorPage` | Add, change, pause, duplicate and delete alerts |
| Inbox | `NavigationSubmenu` | Read notifications and choose where to review an alert |
| Dashboard with an alert | `DashboardPage` with `alert` | Review the alert among the other figures of a dashboard |

## Flow

1. **Set up.** New Alert opens an empty alert. Picking a formula or variable fills in its name, the unit of the values and the dashboards that show it. The page shows at once which objects are past the thresholds as they are typed.
2. **Trigger.** Values are checked once a day, and once when an alert is saved. Each object past a threshold becomes a triggered alert.
3. **Notify.** The people of the alert get it in the Inbox; client contacts get it in a summary email on a schedule, never one email per alert, and only for the objects of their own fund. Every object reaches someone: an alert with only clients can't be saved while one of its objects is outside their funds. How Often in the Inbox sets whether people hear again while the value stays past the threshold.
4. **Choose where to review.** A click on the notification lists the dashboards picked for the alert, then the Alert Station, which is always there. An alert with no dashboard opens in the Alert Station right away.
5. **Review.** The dashboard opens with the object selected, the alert above the rows, the KPI card marked and the thresholds in the chart. Mark as Reviewed takes the alert off the count; Next Alert goes on with the one that needs attention most.

## Alert Station Dashboard

- Header: Objects and the date, like the other dashboards; Manage Alerts (`outline`) and New Alert (`primary`).
- KPI cards: Triggered alerts, Critical alerts, Not reviewed. More alerts is bad news, so an increase is red.
- Triggered Alerts: critical first, then the latest. Reviewed ones are hidden until Show reviewed is on. The whole row opens the alert in the side panel; the Review In badge opens it in a dashboard. On an earlier date the row, the panel and the dashboard all show that day: "was 65.5% on 09/30/2026". Reviewing it there leaves a later crossing of the same object New. Back returns to the day people came from.
- Alerts by Month and Alerts by Object: stacked by level.

## Alert Setup

| Card | Fields |
| --- | --- |
| The alert's name | Formula or Variable (`SelectInput` with `search`), Name, Objects (`MultiSelect`, whole groups as one pick). In the header: Active, Duplicate Alert, Delete Alert |
| Thresholds | `ThresholdBuilder`, then the last 12 months of one object with the thresholds as lines |
| Review In | A checkbox per dashboard that shows the formula or variable, grouped by type |
| Notifications | Inbox (colleagues), Summary Email to Clients (contacts), How Often in the Inbox |
| Past a Threshold Now | The objects past a threshold with the settings on screen. A click shows the object in the chart |

- Only formulas and variables whose value is a number can have an alert: no dates or text.
- An empty threshold starts on the side where the value gets worse: below for occupancy, above for expense ratio.
- Changing to a formula with another unit empties the values: a limit in percent means nothing in dollars.
- The page opens with the first alert, on a phone with the list.
- Each item in the list has a badge that names the highest level and counts its objects ("2 critical"); the tooltip has both levels. "Paused" while the alert is off, "Unsaved" while it has changes.
- Unsaved changes stay with their alert, also while people look at a dashboard or another alert. A new alert is first in the list, "Unsaved", until it is saved or discarded; several can be open at once.
- Save stays enabled: it shows what is missing and moves the focus there (see `EditorPage`, Saving).
- "All assets" also covers assets that are added to the portfolio later.

## Counts

| Where | Counts |
| --- | --- |
| Alert Station in the menu | Triggered alerts nobody has reviewed |
| Inbox in the menu | Unread notifications of this person |
| Alert in the setup list | Objects past its most serious threshold now |

Opening a notification reads it. Reviewing an alert reads it too, and is for everyone: the others see who reviewed it and when.

## States

| State | What shows |
| --- | --- |
| Nobody has set up an alert | `Empty` "No Alerts Yet" with New Alert; no filters or other actions in the header |
| Nothing is past a threshold | "Nothing Triggered" under the table's header and in place of the charts; the counts are 0 |
| Everything is reviewed | "All Alerts Reviewed" under the table's header, with Show Reviewed Alerts |
| Loading | Skeletons, on the first load and when the objects or the date change |
| Could not be loaded | A `danger` `Alert` with Try Again in place of the dashboard |
| Something is missing on save | Each field says what to do, and the first one gets the focus; nothing is saved |
| Formula on no dashboard | "Not on a Dashboard Yet": the alert opens in the Alert Station |
| Paused | The settings stay; nothing is checked, and its triggered alerts leave the counts |
| Inbox without notifications | "No Notifications Yet" |

## Narrow Screens

The templates rearrange as in their specs. The setup shows the list or one alert at a time, a threshold takes two lines, the triggered alert lies over the page, and the Inbox opens inside the menu drawer.

## Keyboard

- Opening an alert moves the focus to the side panel, or to the alert at the top of the dashboard. Escape or Close goes back to the row; when the row is gone, to the one that took its place.
- On a phone, opening an alert of the setup moves the focus to its settings.
- Saving, discarding and deleting move the focus to the open alert or its item in the list, never to the top of the page.
- Escape in the Inbox closes the Review In popup first, then the Inbox.

## Rules

- Everything on the pages comes from the same check (`triggeredAlerts`), so a changed threshold changes the counts, the table, the charts and the Inbox together.
- A level is always named, never a color alone: in badges ("Critical", "Critical below 90%") and in the lines of a chart. Warning is `warning-muted`, critical is `danger-muted`.
- A triggered alert is named by its alert and object: "Low occupancy, Oakwood Gardens".
- Only dashboards that show the formula or variable can be picked, so people always find the value they came for.
- Active applies right away; the other settings are saved with the floating footer.
- Deleting asks first. To stop an alert for a while, people pause it.
- The filters of the header never change what is checked, only what is shown.
