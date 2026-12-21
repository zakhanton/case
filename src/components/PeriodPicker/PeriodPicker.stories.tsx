import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { specDescription } from '../../docs/spec';
import { AsOfDate, HeaderPeriod, ToolbarPeriod, asOfPresets, exampleToday, periodPresets, periodToDatePresets } from '../../docs/examples/realEstate';
import {
  DashboardPeriodProvider,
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
 * Badge, for the page header of a dashboard: a size `s` outline badge with the period. It opens the same list and
 * calendar as the dropdown and sets the dashboard period.
 */
export const Badge: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example variant="badge" unit="day" label="Dashboard period" presets={periodToDatePresets} defaultValue="ytd" />
      <Example
        variant="badge"
        unit="day"
        label="Dashboard period"
        presets={periodToDatePresets}
        defaultValue={{ start: new Date(2026, 6, 1), end: new Date(2026, 8, 30) }}
      />
    </div>
  ),
};

/** A dashboard period badge over three widget pickers that follow it (`DashboardPeriodProvider`, `useWidgetPeriod`). */
function FollowingPickers() {
  const [period, setPeriod] = useState<PeriodValue>('qtd');
  return (
    <div className="flex flex-col items-start gap-xxl">
      <div className="flex items-center gap-l">
        <span className="text-body-m text-on-surface-muted">Dashboard period</span>
        <PeriodPicker
          variant="badge"
          unit="day"
          label="Dashboard period"
          presets={periodToDatePresets}
          value={period}
          onChange={setPeriod}
          max={exampleToday}
          today={exampleToday}
        />
      </div>
      <DashboardPeriodProvider period={resolvePeriod(period, periodToDatePresets)}>
        <div className="flex flex-col gap-l">
          {[
            { name: 'Toolbar row (months)', picker: <ToolbarPeriod /> },
            { name: 'Compact header (days)', picker: <HeaderPeriod align="start" /> },
            { name: 'Snapshot (as of a day)', picker: <AsOfDate /> },
          ].map(({ name, picker }) => (
            <div key={name} className="flex items-center gap-l">
              <span className="w-width15 text-body-s text-on-surface-muted">{name}</span>
              {picker}
            </div>
          ))}
        </div>
      </DashboardPeriodProvider>
    </div>
  );
}

/**
 * Dashboard period: widget pickers show the period picked in the page header badge, as their own preset where one
 * covers the same months or days (Quarter to date is the Quarter segment), otherwise as a custom period; a snapshot
 * shows the last day. Pick another period in a widget picker: it keeps it until the dashboard period changes.
 */
export const DashboardPeriod: Story = {
  name: 'Dashboard Period',
  render: () => <FollowingPickers />,
};
