import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { specDescription } from '../../docs/spec';
import { AsOfDate, ToolbarPeriod, asOfPresets, exampleToday, exampleYesterday, periodPresets, periodToDatePresets } from '../../docs/examples/realEstate';
import {
  DashboardDateProvider,
  PeriodPicker,
  formatPeriod,
  isPeriodRange,
  periodPickerVariants,
  resolvePeriod,
  type PeriodPickerProps,
  type PeriodValue,
} from './PeriodPicker';
import spec from './PeriodPicker.spec.md?raw';

/** A controlled picker that prints the selected period under it. */
function Example(props: Omit<PeriodPickerProps, 'value' | 'onChange'> & { defaultValue: PeriodValue }) {
  const { defaultValue, ...rest } = props;
  const [value, setValue] = useState<PeriodValue>(defaultValue);
  return (
    <div className="flex flex-col items-start gap-s">
      <PeriodPicker today={exampleToday} max={exampleToday} {...rest} value={value} onChange={setValue} />
      <p className="text-caption text-on-surface-muted">
        Value: {isPeriodRange(value) ? formatPeriod(value, rest.unit) : value}
      </p>
    </div>
  );
}

const meta = {
  title: 'Components/PeriodPicker',
  component: PeriodPicker,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    variant: 'segmented',
    presets: periodPresets,
    value: 'year',
    onChange: () => {},
    unit: 'month',
    custom: true,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: periodPickerVariants },
    presets: { control: false },
    value: { control: false },
    onChange: { control: false },
  },
  render: (args) => (
    <div className="flex">
      <Example {...args} defaultValue={args.value} />
    </div>
  ),
} satisfies Meta<typeof PeriodPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * Segmented, for a toolbar row: Month, Quarter, Year and Custom. Custom opens a calendar of months; once a range is
 * picked the segment shows it.
 */
export const Segmented: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example presets={periodPresets} defaultValue="quarter" />
      <Example presets={periodPresets} defaultValue={{ start: new Date(2026, 0, 1), end: new Date(2026, 5, 1) }} />
    </div>
  ),
};

/**
 * Dropdown, for a compact header: one button with the period; the list of presets and a calendar of days open
 * under it. "Custom period" is selected while the value is a range.
 */
export const Dropdown: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example variant="dropdown" align="end" unit="day" presets={periodToDatePresets} defaultValue="ytd" />
      <Example
        variant="dropdown"
        align="end"
        unit="day"
        presets={periodToDatePresets}
        defaultValue={{ start: new Date(2026, 9, 1), end: new Date(2026, 10, 30) }}
      />
    </div>
  ),
};

/**
 * One date (`selection="single"`), for snapshot widgets: "as of" presets, or a custom day picked in the calendar.
 */
export const SingleDate: Story = {
  name: 'Single Date',
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example
        variant="dropdown"
        selection="single"
        unit="day"
        label="Date"
        presets={asOfPresets}
        defaultValue="month-end"
      />
      <Example
        variant="dropdown"
        selection="single"
        unit="day"
        label="Date"
        presets={asOfPresets}
        defaultValue={{ start: new Date(2026, 9, 31), end: new Date(2026, 9, 31) }}
      />
    </div>
  ),
};

/** Custom period units: a range of months (default) or of days. */
export const Units: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example
        presets={periodPresets}
        unit="month"
        defaultValue={{ start: new Date(2026, 3, 1), end: new Date(2026, 8, 1) }}
      />
      <Example
        presets={periodPresets}
        unit="day"
        defaultValue={{ start: new Date(2026, 11, 1), end: new Date(2026, 11, 15) }}
      />
    </div>
  ),
};

/** Presets only (`custom={false}`), where a widget allows no other period. */
export const PresetsOnly: Story = {
  name: 'Presets Only',
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example presets={periodPresets} custom={false} defaultValue="month" />
      <Example variant="dropdown" align="end" presets={periodToDatePresets} custom={false} defaultValue="l12m" />
    </div>
  ),
};

/**
 * Badge, for the page header of a dashboard: a size `s` outline badge with one date (`selection="single"`): "as of"
 * presets or a custom day. It sets the dashboard date.
 */
export const Badge: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example variant="badge" selection="single" unit="day" label="Dashboard date" presets={asOfPresets} defaultValue="yesterday" />
      <Example
        variant="badge"
        selection="single"
        unit="day"
        label="Dashboard date"
        presets={asOfPresets}
        defaultValue={{ start: new Date(2026, 9, 31), end: new Date(2026, 9, 31) }}
      />
    </div>
  ),
};

/**
 * Icon, for a widget date while it shows the dashboard date: a ghost calendar icon button with the date in its
 * tooltip, opening the same dropdown. Once the widget shows another date it becomes a `dropdown` button.
 */
export const Icon: Story = {
  render: () => (
    <Example variant="icon" selection="single" unit="day" label="Date" presets={asOfPresets} defaultValue="yesterday" />
  ),
};

/** A dashboard date badge over a widget's date picker that follows it, and a period picker that doesn't. */
function FollowingPickers() {
  const [date, setDate] = useState<PeriodValue>('yesterday');
  return (
    <div className="flex flex-col items-start gap-xxl">
      <div className="flex items-center gap-l">
        <span className="text-body-m text-on-surface-muted">Dashboard date</span>
        <PeriodPicker
          variant="badge"
          selection="single"
          unit="day"
          label="Dashboard date"
          presets={asOfPresets}
          value={date}
          onChange={setDate}
          max={exampleYesterday}
          today={exampleToday}
        />
      </div>
      <DashboardDateProvider date={resolvePeriod(date, asOfPresets)?.end}>
        <div className="flex flex-col gap-l">
          {[
            { name: 'Widget date (follows)', picker: <AsOfDate align="start" /> },
            { name: 'Widget period (its own)', picker: <ToolbarPeriod /> },
          ].map(({ name, picker }) => (
            <div key={name} className="flex items-center gap-l">
              <span className="w-width15 text-body-s text-on-surface-muted">{name}</span>
              {picker}
            </div>
          ))}
        </div>
      </DashboardDateProvider>
    </div>
  );
}

/**
 * Dashboard date: a widget's date picker shows the date picked in the page header badge (as its preset on the same
 * day, otherwise as a custom date). While it shows the dashboard date it is the ghost calendar icon; pick another
 * date in it and it becomes a date button, which it keeps until the dashboard date changes. A chart
 * over a period also has its own period picker, which the dashboard date doesn't change.
 */
export const DashboardDate: Story = {
  name: 'Dashboard Date',
  render: () => <FollowingPickers />,
};
