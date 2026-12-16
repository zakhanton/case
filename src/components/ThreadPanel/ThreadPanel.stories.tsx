import { useRef, useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { DemoConversation, MyMessage, people, text } from '../../docs/examples/thread';
import { Button, IconButton } from '../Button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../Empty';
import { Icon } from '../Icon';
import { Bubble } from '../Message';
import { MessageInput } from '../MessageInput';
import type { MessageScrollerHandle } from '../MessageScroller';
import { ThreadPanel } from './ThreadPanel';
import spec from './ThreadPanel.spec.md?raw';

/** A working thread: sending adds your message and scrolls to it. */
function LiveThread({
  initial = true,
  title = 'Comments',
  subtitle,
}: {
  initial?: boolean;
  title?: string;
  subtitle?: string;
}) {
  const [sent, setSent] = useState<(string | null)[]>([]);
  const scroller = useRef<MessageScrollerHandle>(null);
  const empty = !initial && sent.every((m) => m === null);
  let body: ReactNode = (
    <>
      {initial && <DemoConversation />}
      {sent.map((s, i) =>
        s === null ? null : (
          <MyMessage key={i} time="Now" onDelete={() => setSent((all) => all.map((m, j) => (j === i ? null : m)))}>
            <Bubble>{text(s)}</Bubble>
          </MyMessage>
        ),
      )}
    </>
  );
  if (empty) {
    body = (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon name="chat-alt" size={24} />
          </EmptyMedia>
          <EmptyTitle>No Comments Yet</EmptyTitle>
          <EmptyDescription>Start the discussion. Type @ to mention someone and notify them.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="flex h-height50">
      <ThreadPanel
        inline
        title={title}
        subtitle={subtitle}
        scrollerRef={scroller}
        action={<IconButton icon="meatballs-menu" label="More Actions" variant="ghost" size="s" />}
        input={
          <MessageInput
            people={people}
            onAttach={() => {}}
            onSend={({ text: t }) => {
              setSent((s) => [...s, t]);
              requestAnimationFrame(() => scroller.current?.scrollToEnd());
            }}
          />
        }
      >
        {body}
      </ThreadPanel>
    </div>
  );
}

const meta = {
  title: 'Components/ThreadPanel',
  component: ThreadPanel,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { title: 'Comments', subtitle: 'Harbor Point Plaza · Lease renewal', inline: true },
  render: (args) => <LiveThread title={args.title} subtitle={args.subtitle} />,
} satisfies Meta<typeof ThreadPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A discussion about an asset. Send a message, type @ to mention, hover your own message to delete it. */
export const Default: Story = {};

/** No messages yet: an `Empty` state fills the body. */
export const NoMessages: Story = {
  render: () => <LiveThread initial={false} title="Comments" subtitle="Q3 rent roll report" />,
};

/** Read-only (no `input`): an archived thread. */
export const ReadOnly: Story = {
  render: () => (
    <div className="flex h-height50">
      <ThreadPanel inline title="Discussion" subtitle="Archived on 1 December">
        <DemoConversation />
      </ThreadPanel>
    </div>
  ),
};

/** Opened from a page: a drawer over the right side, closed with the close button or Escape. */
export const AsDrawer: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button leadingIcon="chat-alt" onClick={() => setOpen(true)}>
          Open Comments
        </Button>
        <ThreadPanel
          open={open}
          onClose={() => setOpen(false)}
          title="Comments"
          subtitle="Harbor Point Plaza"
          input={<MessageInput people={people} onAttach={() => {}} />}
        >
          <DemoConversation />
        </ThreadPanel>
      </>
    );
  },
};
