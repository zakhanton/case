import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { BudgetAnalysisAlert } from '../../docs/examples/lists';
import { Button } from '../Button';
import { Container } from '../Container';
import { ModalFooter } from '../Footer';
import { PanelHeader, PopupHeader } from '../Header';
import { Item, ItemContent, ItemGroup, ItemTitle } from '../Item';
import { Alert, alertVariants, type AlertVariant } from './Alert';
import spec from './Alert.spec.md?raw';

const examples: Record<AlertVariant, { title: string; description: string }> = {
  info: { title: 'Reports use data as of 06/30/2026', description: 'Figures entered after that date appear in the next quarterly report.' },
  warning: { title: 'Lease expires in 30 days', description: 'Renew the lease for Harbor View, unit 204, or mark it as vacant.' },
  danger: { title: 'Rent roll import failed', description: 'Rows 12 and 48 have no unit number. Fix the file and upload it again.' },
  success: { title: 'All properties are up to date', description: 'Every rent roll for March has been received and checked.' },
};

const meta = {
  title: 'Components/Alert',
  component: Alert,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { variant: 'info', ...examples.info },
  argTypes: {
    variant: { control: 'inline-radio', options: alertVariants },
    title: { control: 'text' },
    description: { control: 'text' },
    actions: { control: false },
  },
  render: (args) => (
    <div className="w-width40">
      <Alert {...args} />
    </div>
  ),
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The four variants: `info`, `warning`, `danger`, `success`. */
export const Variants: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      {alertVariants.map((variant) => (
        <Alert key={variant} variant={variant} {...examples[variant]} />
      ))}
    </div>
  ),
};

/** Title only, without text. */
export const TitleOnly: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      {alertVariants.map((variant) => (
        <Alert key={variant} variant={variant} title={examples[variant].title} />
      ))}
    </div>
  ),
};

/** Size `s` buttons under the text, at the left side. */
export const WithButtons: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <Alert
        variant="warning"
        {...examples.warning}
        actions={
          <>
            <Button size="s" variant="primary">Renew Lease</Button>
            <Button size="s">Mark as Vacant</Button>
          </>
        }
      />
      <Alert variant="danger" {...examples.danger} actions={<Button size="s">Upload Again</Button>} />
      <Alert variant="info" {...examples.info} actions={<Button size="s">Learn More</Button>} />
    </div>
  ),
};

/**
 * Buttons that list records: each shows how many budgets it acts on and opens a popup of them (asset, "Legal entity ·
 * PMC", when the analysis finished). The budgets list's analysis alert, with Finalize Imports open.
 */
export const WithRecordLists: Story = {
  render: () => (
    <div className="w-width40 pb-44">
      <BudgetAnalysisAlert open="finalize" />
    </div>
  ),
};

/** Alerts fill the width of their container: first in the body of a modal and of a popup. */
export const InContainers: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Container
        variant="modal"
        size="m"
        inline
        header={<PanelHeader title="Import Rent Roll" onClose={() => {}} />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="primary">Import</Button>} />}
      >
        <div className="flex flex-col gap-xxl px-l">
          <Alert
            variant="danger"
            {...examples.danger}
            actions={<Button size="s">Download Error Report</Button>}
          />
          <p className="text-body-m">The other 214 rows are valid and will be imported.</p>
        </div>
      </Container>
      <Container variant="popup" size="s" header={<PopupHeader title="Properties" />}>
        <div className="flex flex-col gap-l">
          <Alert variant="info" title="3 properties are archived" />
          <ItemGroup variant="single">
            {['Harbor View', 'Maple Court', 'Riverside Lofts', 'Oak Plaza'].map((name) => (
              <Item key={name} as="button">
                <ItemContent>
                  <ItemTitle>{name}</ItemTitle>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </div>
      </Container>
    </div>
  ),
};
