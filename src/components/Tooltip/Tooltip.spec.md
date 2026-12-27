# Tooltip

A small bubble on the contrasting `primary` background, with a smooth pointer to the element it belongs to. It names an icon button, gives extra info about an element of the page, or, opened by itself, highlights something new or important.

## When to Use

- On hover and focus of an `IconButton`: its name in Title Case ("Edit Asset"). This is the usual case.
- On hover of an element that needs more info than fits on the page: a KPI, a status, a column header.
- Opened automatically (`open`) to highlight something new or important on a page: a new feature, an alert. Give it a footer button ("Got It") to close it, and show only one at a time.

## Structure

Top to bottom inside the box; only the body is required.

1. Header (`title`, optional): `h5`, Title Case, `on-primary`.
2. Body (`content`): `body-m` regular, `on-primary`, sentence case (the name of an icon button: Title Case). Scrolls when it is taller than `height40` (640px); the header and footer stay. While there is more content above or below, a `height1-5` (24px) shade fades from `primary` to transparent over that edge of the body, so it is clear that content is hidden there; it disappears at the end of the scroll.
3. Footer (`actions`, optional): size `s` `primary` `Button`s, right aligned, `gap-l` apart. On the `primary` background they read like secondary buttons, as in `Toast` and `FloatingFooter`. Clicking one closes the tooltip.

The pointer sits on the edge facing the trigger, centered: a 24 × 10px bell curve with a rounded tip, filled with `primary`, that flows out of the box edge with no corner.

| | |
| --- | --- |
| Width | fits the content (one line stays one line), at most `width30` (480px); longer text wraps |
| Height | body only, one line: `height2` (32px); body at most `height40` (640px), then it scrolls |
| Padding | body only: `px-l`, `py-m`. With header or footer: `px-l`, `pt-l` above the first part, `pb-l` below the last, `s` between parts |
| Background | `primary`, text `on-primary` |
| Radius | `rounded-lg` (8px) |
| Shadow | `shadow-lg` |
| Distance | `xs` (2px) between the pointer tip and the trigger |

## Placement

`placement`: `top` (default), `bottom`, `left`, `right` of the trigger, centered on it. Choose the side with room; `top` unless the trigger is at the top of the page.

`portal`: renders the tooltip in `document.body` at a fixed position next to the trigger, so a scrolling or `overflow-hidden` parent does not clip it. Used by the collapsed `Navigation` rail. A portaled tooltip closes when anything scrolls. On `top` and `bottom` its box stays inside the window: near a side it moves in, while the pointer stays on the trigger.

## Behavior

- Hover opens it after `delay` (default 300ms); focus opens it at once.
- Leaving the trigger closes it after 100ms, so the pointer can move onto the tooltip (to scroll it or click a footer button). Blur and Escape close it.
- It replaces the native `title` of the trigger, so `IconButton`'s browser tooltip does not show twice.
- Controlled with `open` and `onOpenChange` for automatic tooltips; `defaultOpen` for an uncontrolled start.
- `disabled` turns the tooltip off.

## Props

`children` (one trigger element), `content`, `title`, `actions`, `placement` (`top` | `bottom` | `left` | `right`, default `top`), `open`, `defaultOpen`, `onOpenChange`, `delay` (ms, default 300), `disabled`, `portal`, plus native `<div>` attributes for the box. The box has `role="tooltip"` and the trigger gets `aria-describedby` while it is open.

## Rules

- An icon button's name is Title Case, like button text. All other body text is sentence case, without a period at the end when it is one short line; button labels and titles in Title Case.
- Keep it short: one line for icon buttons. Use a header and footer only for highlights and rich info.
- Never put a form, inputs or a list of actions in a tooltip: use a popup (`Container`).
- At most 2 footer buttons.
- Use only regular-style icons (2px stroke).
