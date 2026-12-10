import { useState, type ComponentProps, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button } from '../Button';
import { Toast, toastVariants } from './Toast';
import { ToastProvider, useToast } from './ToastProvider';
import spec from './Toast.spec.md?raw';

/** Stand-in for a page: toasts sit at its top center. */
function Page({ children }: { children?: ReactNode }) {
  return <div className="relative h-72 w-width40 overflow-hidden rounded-xl bg-surface-muted">{children}</div>;
}

/** Shows the toast again a moment after it closes, so the countdown can be watched more than once. */
function Replay(props: ComponentProps<typeof Toast>) {
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState(true);
  return (
    <div className="flex h-height3 items-center">
      {open ? (
        <Toast key={round} {...props} onClose={() => (setOpen(false), setTimeout(() => (setRound((r) => r + 1), setOpen(true)), 800))} />
      ) : null}
    </div>
  );
}

const meta = {
  title: 'Components/Toast',
  component: Toast,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    variant: 'success',
    message: 'Changes saved',
    duration: 5000,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: toastVariants },
    duration: { control: { type: 'number', min: 0, step: 1000 } },
    message: { control: 'text' },
    action: { control: false },
  },
  render: (args) => (
    <Page>
      <div className="absolute inset-x-xxl top-xxl flex justify-center">
        <Replay {...args} />
      </div>
    </Page>
  ),
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One toast at the top center of a page. It closes after the countdown and comes back for the demo. Hover it to pause. */
export const Default: Story = {};

const examples = {
  success: 'Portfolio settings updated',
  warning: 'Rent roll import finished with 3 skipped rows',
  danger: 'Report could not be exported',
  accent: 'John Doe created the asset Riverside Plaza',
} as const;

/** Every variant: `success`, `warning`, `danger` (error), `accent` (informational). */
export const Variants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-l">
      {toastVariants.map((variant) => (
        <Replay key={variant} variant={variant} message={examples[variant]} />
      ))}
    </div>
  ),
};

/** With an action after the message: one size `s` `primary` button. */
export const WithAction: Story = {
  args: {
    variant: 'accent',
    message: 'John Doe created the asset Riverside Plaza',
    action: (
      <Button variant="primary" size="s">
        View Asset
      </Button>
    ),
  },
};

/** `duration={0}`: no auto close and no countdown ring; only the close button closes it. */
export const NoAutoClose: Story = {
  args: { variant: 'danger', message: 'Connection lost. Changes are not saved', duration: 0 },
};

/** A long message is truncated to one line; the toast is never wider than the page minus `xxl` on each side. */
export const LongMessage: Story = {
  args: {
    variant: 'warning',
    message: 'Lease for Unit 204 at Riverside Plaza ends in 30 days and has no renewal or termination notice yet',
  },
};

function Triggers() {
  const toast = useToast();
  return (
    <div className="flex h-full flex-wrap content-end items-end justify-center gap-l p-xxl">
      <Button onClick={() => toast.show({ variant: 'success', message: 'Portfolio settings updated' })}>
        Save Settings
      </Button>
      <Button
        onClick={() =>
          toast.show({
            variant: 'accent',
            message: 'John Doe created the asset Riverside Plaza',
            action: (
              <Button variant="primary" size="s">
                View Asset
              </Button>
            ),
          })
        }
      >
        Another User Creates Asset
      </Button>
      <Button onClick={() => toast.show({ variant: 'warning', message: 'Rent roll import finished with 3 skipped rows' })}>
        Import Rent Roll
      </Button>
      <Button onClick={() => toast.show({ variant: 'danger', message: 'Report could not be exported' })}>
        Export Report
      </Button>
    </div>
  );
}

/** `ToastProvider` and `useToast()`: click the buttons to show toasts. Newest on top, at most 3. */
export const Stack: Story = {
  render: () => (
    <Page>
      <ToastProvider position="parent">
        <Triggers />
      </ToastProvider>
    </Page>
  ),
};
