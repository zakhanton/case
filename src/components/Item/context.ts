import { createContext } from 'react';

/**
 * `true` inside an `Item` rendered as a `<label>`. Checkbox, RadioButton and Switch then render their
 * own wrapper as a `<span>`, so labels never nest and a click anywhere on the item toggles the control.
 */
export const InsideItemLabel = createContext(false);

/** `true` inside an `ItemGroup`: a `div` item becomes a list item. */
export const InsideItemGroup = createContext(false);
