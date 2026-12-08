import { createContext, useId, useState, type ReactNode } from 'react';
import { CheckboxGroup, type CheckboxGroupProps } from '../Checkbox/CheckboxGroup';

export interface RadioGroupContextValue {
  name: string;
  value?: string;
  select: (value: string) => void;
  disabled?: boolean;
}
export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<CheckboxGroupProps, 'onChange' | 'defaultValue'> {
  /** Shared `name` of the radio buttons. Generated when not set. */
  name?: string;
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called with the value of the selected radio button. */
  onChange?: (value: string) => void;
  /** `RadioButton` components, each with a `value`. */
  children: ReactNode;
}

/** Radio buttons under one label; exactly one can be On. */
export function RadioGroup({ name, value: valueProp, defaultValue, onChange, disabled, ...rest }: RadioGroupProps) {
  const autoName = useId();
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const select = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };
  return (
    <RadioGroupContext.Provider value={{ name: name ?? autoName, value, select, disabled }}>
      <CheckboxGroup role="radiogroup" disabled={disabled} {...rest} />
    </RadioGroupContext.Provider>
  );
}
