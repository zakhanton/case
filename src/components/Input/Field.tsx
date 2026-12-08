import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Label, type LabelSize } from '../Label';

/** Label above, control, error caption below. Shared by Input and SelectInput. */
export function Field({
  label,
  labelSize,
  htmlFor,
  labelId,
  caption,
  captionId,
  className,
  children,
}: {
  label?: ReactNode;
  labelSize: LabelSize;
  htmlFor?: string;
  labelId?: string;
  caption?: ReactNode;
  captionId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={clsx('flex w-full flex-col gap-s', className)}>
      {label && (
        <Label size={labelSize} htmlFor={htmlFor} id={labelId}>
          {label}
        </Label>
      )}
      {children}
      {caption && (
        <p id={captionId} className="text-caption text-on-surface-danger">
          {caption}
        </p>
      )}
    </div>
  );
}
