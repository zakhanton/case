import { useId, type ReactNode, type TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';
import { Field } from './Field';
import { boxState } from './inputStyles';

export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows'> {
  /** Text lines of reserved height. 3 by default; set more only when a field needs it. Longer text scrolls. */
  rows?: number;
  /** Label above the text area, sentence case. Uses the `s` label, like an `m` input. */
  label?: ReactNode;
  /** `true` gives a `line-danger` stroke. A string also shows it as a caption under the text area. */
  error?: boolean | string;
}

/** Multi-line text field: the `m` input box with a height reserved for `rows` lines of Body M. */
export function TextArea({ rows = 3, label, error, disabled, id: idProp, className, ...rest }: TextAreaProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const caption = typeof error === 'string' && error ? error : undefined;
  const captionId = `${id}-caption`;

  return (
    <Field label={label} labelSize="s" htmlFor={id} caption={caption} captionId={captionId} className={className}>
      <div className={clsx('flex w-full rounded-md border text-body-m transition-colors', boxState({ error: !!error, disabled }))}>
        <textarea
          id={id}
          rows={rows}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={caption ? captionId : undefined}
          className="min-w-0 flex-1 resize-none rounded-md bg-transparent px-l py-m outline-none placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:placeholder:text-on-surface-disabled"
          {...rest}
        />
      </div>
    </Field>
  );
}
