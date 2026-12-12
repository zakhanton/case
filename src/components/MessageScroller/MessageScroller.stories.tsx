import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { DemoConversation, TheirMessage, text } from '../../docs/examples/thread';
import { Button } from '../Button';
import { Bubble } from '../Message';
import { MessageScroller } from './MessageScroller';
import spec from './MessageScroller.spec.md?raw';

const meta = {
  title: 'Components/MessageScroller',
  component: MessageScroller,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { defaultPosition: 'end', label: 'Messages' },
  argTypes: {
    defaultPosition: { control: 'inline-radio', options: ['start', 'end'] },
    children: { control: false },
  },
  render: (args) => (
    <div className="flex h-height40 w-width30 flex-col overflow-hidden rounded-xl border border-line">
      <MessageScroller {...args}>
        <DemoConversation />
      </MessageScroller>
    </div>
  ),
} satisfies Meta<typeof MessageScroller>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens at the newest message. Scroll up: the top shade, the bottom shade and "Jump To Latest" appear. */
export const Default: Story = {};

const incoming = [
  'Tenant in 3A reported a leak under the kitchen sink.',
  'Plumber is booked for tomorrow at 9:00.',
  '@Alex Morgan do we charge this to the tenant or the building?',
  'Lease says the building covers plumbing. I will log it under repairs.',
];

/**
 * New messages arrive with "Add Message". At the newest message the list follows them; scrolled up it stays put and
 * the button counts them ("New Messages").
 */
export const Live: Story = {
  render: function Render(args) {
    const [count, setCount] = useState(0);
    return (
      <div className="flex flex-col gap-l">
        <div className="flex h-height40 w-width30 flex-col overflow-hidden rounded-xl border border-line">
          <MessageScroller {...args}>
            <DemoConversation />
            {Array.from({ length: count }, (_, i) => (
              <TheirMessage key={i} from={i % 2 ? 'tom' : 'sarah'} time={`11:${String(10 + i).padStart(2, '0')}`}>
                <Bubble>{text(incoming[i % incoming.length])}</Bubble>
              </TheirMessage>
            ))}
          </MessageScroller>
        </div>
        <div>
          <Button size="s" leadingIcon="add-round" onClick={() => setCount((c) => c + 1)}>
            Add Message
          </Button>
        </div>
      </div>
    );
  },
};
