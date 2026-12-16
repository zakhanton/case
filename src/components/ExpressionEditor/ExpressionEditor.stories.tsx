import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { portfolioVariables, sampleFormulas, widgetConfig, widgetConfigInvalid } from '../../docs/examples/formulas';
import { Button, IconButton } from '../Button';
import { Container } from '../Container';
import { PanelHeader } from '../Header';
import { ModalFooter } from '../Footer';
import { Input } from '../Input';
import { ExpressionEditor } from './ExpressionEditor';
import spec from './ExpressionEditor.spec.md?raw';

const meta = {
  title: 'Components/ExpressionEditor',
  component: ExpressionEditor,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    language: 'formula',
    title: 'Net Operating Income',
    defaultValue: sampleFormulas.noi,
    variables: portfolioVariables,
    hint: 'Q4 2026: €1.58M',
    variableStyle: 'text',
    size: 'm',
  },
  argTypes: {
    variables: { control: false },
    functions: { control: false },
    actions: { control: false },
    onValueChange: { control: false },
  },
  render: (args) => (
    <div className="max-w-width40">
      <ExpressionEditor key={`${args.language}-${args.defaultValue}`} {...args} />
    </div>
  ),
} satisfies Meta<typeof ExpressionEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A KPI formula built from variable references (`namespace.key`, lowercase). Variables are suggested by reference
 * or name while typing (try `noi`, `occupancy` or `rentroll.`), functions by name; Ctrl+Space opens the list. The
 * status bar shows the result for the current period while the formula is valid.
 */
export const Formula: Story = {};

/**
 * Variable look, option B: variables on a tinted `accent-muted` background, so they read as references rather
 * than text. Option A (`text`, default) is the story above. Pick one; the other will be removed.
 */
export const VariablePills: Story = {
  args: {
    variableStyle: 'pill',
    defaultValue: sampleFormulas.occupancy,
    title: 'Occupancy Rate',
    hint: 'Q4 2026: 94.6%',
  },
};

/** Formulas can span lines and carry `//` comments. Lines wrap by default; the Wrap Lines button switches it. */
export const MultiLine: Story = {
  args: {
    defaultValue: sampleFormulas.egi,
    title: 'Effective Gross Income',
    hint: 'Q4 2026: €5.24M',
    lineNumbers: true,
  },
};

/** Alert thresholds are formulas that compare: here operating expenses growing more than 10% year on year. */
export const AlertThreshold: Story = {
  args: {
    defaultValue: sampleFormulas.opexAlert,
    title: 'Opex Growth Alert',
    hint: 'Not triggered in Q4 2026',
    rows: 3,
  },
};

/**
 * Problems are checked after a short pause in typing. Each one is underlined, its line is tinted
 * `surface-danger`, and the status bar shows the first with its line number. Here: an unknown reference and a
 * bracket that is never closed.
 */
export const WithErrors: Story = {
  args: {
    defaultValue: sampleFormulas.withErrors,
    title: 'Net Initial Yield',
    lineNumbers: true,
    hint: undefined,
  },
};

/** An error from outside the editor, e.g. the server rejected the formula. It replaces the editor's own check. */
export const ExternalError: Story = {
  args: {
    defaultValue: sampleFormulas.perArea,
    title: 'NOI per Square Meter',
    error: 'Lettable area is 0 for 2 properties: the formula divides by zero',
    hint: undefined,
  },
};

/**
 * Widget configuration as JSON, for customer success and advanced clients. Line numbers are on and lines don't
 * wrap. Tab indents (Escape, then Tab, leaves the editor), Enter keeps the indent, Format JSON pretty-prints.
 */
export const Json: Story = {
  args: {
    language: 'json',
    title: 'Widget Configuration',
    defaultValue: widgetConfig,
    variables: undefined,
    hint: undefined,
  },
};

/** Invalid JSON: the browser's parser message, with the line it points at. Format JSON is off until it parses. */
export const JsonInvalid: Story = {
  args: {
    language: 'json',
    title: 'Widget Configuration',
    defaultValue: widgetConfigInvalid,
    variables: undefined,
    hint: undefined,
  },
};

/** Read-only, size `s`: for showing a formula or a configuration that can be copied but not changed. No status bar. */
export const ReadOnly: Story = {
  args: {
    readOnly: true,
    size: 's',
    rows: 1,
    defaultValue: sampleFormulas.occupancy,
    title: 'Occupancy Rate',
    hint: undefined,
  },
};

/** Disabled: no colors, no actions, no status bar. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Sizes `m` (Body M code, default) and `s` (Body S code). */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex max-w-width40 flex-col gap-xxl">
      <ExpressionEditor {...args} size="m" title="Size M" />
      <ExpressionEditor {...args} size="s" title="Size S" />
    </div>
  ),
};

/** Empty, with a placeholder. The status bar explains how to get suggestions. */
export const Empty: Story = {
  args: {
    defaultValue: '',
    title: undefined,
    placeholder: 'Enter a formula, e.g. operational.egi - operational.opex',
    hint: undefined,
  },
};

/** Extra header actions go before Copy: ghost `s` icon buttons, e.g. a help link to the function reference. */
export const WithActions: Story = {
  args: {
    actions: <IconButton icon="book" label="Function Reference" variant="ghost" size="s" />,
  },
};

function FormulaModal() {
  const [name, setName] = useState('Net Operating Income');
  return (
    <Container
      variant="modal"
      size="l"
      inline
      header={<PanelHeader title="Edit Formula" />}
      footer={<ModalFooter onCancel={() => {}} actions={<Button variant="success">Save Formula</Button>} />}
    >
      <div className="flex flex-col gap-xxl px-l">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <ExpressionEditor
          label="Expression"
          defaultValue={sampleFormulas.noi}
          variables={portfolioVariables}
          hint="Q4 2026: €1.58M"
          rows={6}
        />
      </div>
    </Container>
  );
}

/**
 * In a form, here a modal: the editor takes a label above it, like `Input`, and no title in its header. The label is
 * "Expression": the header badge already says "Formula". The body content is `px-l`, like every modal body, so it lines
 * up with the header title.
 */
export const InForm: Story = {
  render: () => <FormulaModal />,
};
