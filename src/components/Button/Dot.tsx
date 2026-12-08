import clsx from 'clsx';
import { dotBase, dotClasses, type ButtonDotColor } from './buttonStyles';

/** The colored dot of Button and IconButton. `true` means `danger`. */
export function Dot({ dot }: { dot?: boolean | ButtonDotColor }) {
  if (!dot) return null;
  return <span aria-hidden className={clsx(dotBase, dotClasses[dot === true ? 'danger' : dot])} />;
}
