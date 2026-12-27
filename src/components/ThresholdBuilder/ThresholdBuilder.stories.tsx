import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { deviceFrame } from '../../docs/deviceFrame';
import { specDescription } from '../../docs/spec';
import { ThresholdBuilder } from './ThresholdBuilder';
import { thresholdProblems, type Threshold } from './thresholds';
import spec from './ThresholdBuilder.spec.md?raw';

const occupancy: Threshold[] = [
  { id: 'warning', condition: 'below', value: '93', level: 'warning' },
  { id: 'critical', condition: 'below', value: '90', level: 'critical' },
];

const meta = {
  title: 'Components/ThresholdBuilder',
  component: ThresholdBuilder,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { value: occupancy, onChange: () => {}, unitAfter: '%' },
  argTypes: { value: { control: false }, onChange: { control: false }, problems: { control: false } },
  render: function Render({ value: initial, problems: _problems, ...args }) {
    const [value, setValue] = useState(initial);
    const problems = thresholdProblems(value, (v) => `${args.unitBefore ?? ''}${v}${args.unitAfter ?? ''}`);
    return (
      <div className="max-w-width40">
        <ThresholdBuilder {...args} value={value} onChange={setValue} problems={problems} />
      </div>
    );
  },
} satisfies Meta<typeof ThresholdBuilder>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two levels on the same side. Add a threshold, or type a critical value over the warning to see the problem. */
export const Default: Story = {};

/** A range: a limit on both sides, in dollars. */
export const Range: Story = {
  args: {
    unitBefore: '$',
    unitAfter: undefined,
    value: [
      { id: 'low', condition: 'below', value: '1,650', level: 'warning' },
      { id: 'high', condition: 'above', value: '2,400', level: 'warning' },
    ],
  },
};

/** One threshold: it can't be removed. */
export const OneThreshold: Story = { args: { value: [occupancy[0]] } };

/** All four pairs of condition and level are in use, so there is nothing to add. */
export const AllThresholds: Story = {
  args: {
    value: [
      ...occupancy,
      { id: 'high', condition: 'above', value: '98', level: 'warning' },
      { id: 'top', condition: 'above', value: '99.5', level: 'critical' },
    ],
  },
};

/** What is wrong shows under the row's value. */
export const Problems: Story = {
  args: {
    value: [
      { id: 'warning', condition: 'below', value: '93', level: 'warning' },
      { id: 'critical', condition: 'below', value: '95', level: 'critical' },
      { id: 'empty', condition: 'above', value: '', level: 'warning' },
    ],
  },
};

export const Disabled: Story = { args: { disabled: true } };

/** On a phone each row takes two lines. */
export const Mobile: Story = {
  // The first decorator is the innermost: the page padding, then the device around it.
  decorators: [
    (Story) => (
      <div className="p-xxl">
        <Story />
      </div>
    ),
    deviceFrame('phone'),
  ],
};
