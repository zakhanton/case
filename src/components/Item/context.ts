import { createContext } from 'react';
import type { ItemVariant } from './Item';

/**
 * `true` inside an `Item` rendered as a `<label>`. Checkbox, RadioButton and Switch then render their
 * own wrapper as a `<span>`, so labels never nest and a click anywhere on the item toggles the control.
 */
export const InsideItemLabel = createContext(false);

/** Variant of the `ItemGroup` around an item (`undefined` outside a group); every item in it uses it. */
export const ItemGroupVariant = createContext<ItemVariant | undefined>(undefined);

/** Variant of the `Item` around a title or description, so they wrap or truncate to match. */
export const ItemVariantContext = createContext<ItemVariant>('single');
