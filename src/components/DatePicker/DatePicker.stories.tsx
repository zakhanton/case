import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { specDescription } from '../../docs/spec';
import { Container } from '../Container';
import { Calendar } from './Calendar';
import { DatePicker, type DatePickerProps } from './DatePicker';
import { formatDate, type DatePickerMode, type DateRange } from './dateUtils';
import spec from './DatePicker.spec.md?raw';

/** A fixed "today" so previews look the same every day. */
const today = new Date(2026, 11, 11);

/** A controlled picker that prints its value under the field. */
function Example(props: DatePickerProps) {
  const [value, setValue] = useState<Date | null>(props.defaultValue ?? null);
  return (
    <div className="flex w-width15 flex-col gap-s pb-96">
      <DatePicker today={today} {...props} value={value} onChange={setValue} />
      <p className="text-caption text-on-surface-muted">Value: {value ? formatDate(value, 'YYYY-MM-DD') : 'empty'}</p>
    </div>
  );
}

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { mode: 'day', label: 'Lease start date', today },
  render: (args) => (
    <div className="w-width15 pb-96">
      <DatePicker {...args} />
    </div>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Daily: pick one day. Type `12152026` or open the calendar. */
export const Daily: Story = {
  render: () => <Example mode="day" label="Lease start date" defaultValue={new Date(2026, 11, 15)} />,
};

/** Weekly: the whole week is one row; the field shows its first and last day. Type any day of the week. */
export const Weekly: Story = {
  render: () => <Example mode="week" label="Reporting week" defaultValue={new Date(2026, 11, 7)} />,
};

/** Monthly: pick a month from the year grid. Typed as `MM/YYYY`. */
export const Monthly: Story = {
  render: () => <Example mode="month" label="Reporting month" defaultValue={new Date(2026, 10, 1)} />,
};

/** The calendar on its own, as it looks in the dropdown, in every mode. */
export const CalendarModes: Story = {
  name: 'Calendar Modes',
  render: () => {
    const Inline = ({ mode, initial }: { mode: DatePickerMode; initial: Date }) => {
      const [value, setValue] = useState<Date | null>(initial);
      return (
        <Container variant="dropdown" size="s">
          <Calendar mode={mode} value={value} onChange={setValue} today={today} />
        </Container>
      );
    };
    return (
      <div className="flex flex-wrap items-start gap-xxxl">
        <Inline mode="day" initial={new Date(2026, 11, 15)} />
        <Inline mode="week" initial={new Date(2026, 11, 7)} />
        <Inline mode="month" initial={new Date(2026, 10, 1)} />
      </div>
    );
  },
};

/**
 * Range selection (`onRangeChange`), days and months: the first pick starts the range, hovering previews it, the
 * second pick ends it. The ends are selected (`primary`), the cells between sit on a `surface-accent` band.
 */
export const CalendarRange: Story = {
  name: 'Calendar Range',
  render: () => {
    const Inline = ({ mode, initial }: { mode: 'day' | 'month'; initial: DateRange }) => {
      const [range, setRange] = useState<DateRange>(initial);
      const pattern = mode === 'month' ? 'MM/YYYY' : 'MM/DD/YYYY';
      return (
        <div className="flex flex-col gap-s">
          <Container variant="dropdown" size="s">
            <Calendar mode={mode} range={range} onRangeChange={setRange} today={today} />
          </Container>
          <p className="text-caption text-on-surface-muted">
            Range: {formatDate(range.start, pattern)} – {formatDate(range.end, pattern)}
          </p>
        </div>
      );
    };
    return (
      <div className="flex flex-wrap items-start gap-xxxl">
        <Inline mode="day" initial={{ start: new Date(2026, 11, 3), end: new Date(2026, 11, 18) }} />
        <Inline mode="month" initial={{ start: new Date(2026, 1, 1), end: new Date(2026, 6, 1) }} />
      </div>
    );
  },
};

/** `min` and `max`: days, weeks and months outside are disabled, and typing one shows an error. */
export const MinMax: Story = {
  name: 'Min and Max',
  render: () => (
    <Example mode="day" label="Inspection date" min={new Date(2026, 11, 3)} max={new Date(2026, 11, 22)} defaultValue={new Date(2026, 11, 10)} />
  ),
};

/** Week starting on Sunday. */
export const SundayStart: Story = {
  name: 'Sunday Start',
  render: () => <Example mode="week" label="Reporting week" weekStartsOn={0} defaultValue={new Date(2026, 11, 6)} />,
};

/** Sizes `s`, `m` and `l`, like Input. */
export const Sizes: Story = {
  render: () => (
    <div className="flex w-width15 flex-col gap-xl pb-96">
      <DatePicker today={today} size="s" label="Small" />
      <DatePicker today={today} size="m" label="Medium" />
      <DatePicker today={today} size="l" label="Large" />
    </div>
  ),
};

/** Empty, filled, error (typed `02/30/2026`), disabled. */
export const States: Story = {
  render: () => (
    <div className="flex w-width15 flex-col gap-xl">
      <DatePicker today={today} label="Empty" />
      <DatePicker today={today} label="Filled" defaultValue={new Date(2026, 11, 15)} />
      <DatePicker today={today} label="Error" error="Enter a valid date" />
      <DatePicker today={today} label="Disabled" disabled defaultValue={new Date(2026, 11, 15)} />
    </div>
  ),
};
