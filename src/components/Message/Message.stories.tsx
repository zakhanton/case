import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { DemoActions, DemoConversation, MyMessage, people, TheirMessage, text } from '../../docs/examples/thread';
import { Avatar } from '../Avatar';
import { Button, IconButton } from '../Button';
import { Icon } from '../Icon';
import {
  Bubble,
  bubbleVariants,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageQuote,
  MessageReactions,
  MessageSeparator,
  messageAligns,
  Reaction,
  type BubbleVariant,
  type MessageAlign,
} from './Message';
import spec from './Message.spec.md?raw';

type PlaygroundArgs = { align: MessageAlign; variant: BubbleVariant; text: string };

const meta = {
  title: 'Components/Message',
  component: Message,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    align: 'start',
    variant: 'muted',
    text: 'Q3 rent roll for Harbor Point is uploaded. Two leases expire in October.',
  } as PlaygroundArgs,
  argTypes: {
    align: { control: 'inline-radio', options: messageAligns },
    variant: { control: 'inline-radio', options: bubbleVariants },
    text: { control: 'text' },
    children: { control: false },
  } as Meta<typeof Message>['argTypes'],
  render: (args) => {
    const { align, variant, text: body } = args as unknown as PlaygroundArgs;
    const maria = people[1];
    return (
      <div className="w-width40">
        <Message align={align}>
          {align === 'start' && (
            <MessageAvatar>
              <Avatar name={maria.name} />
            </MessageAvatar>
          )}
          <MessageContent>
            <MessageHeader name={align === 'start' ? maria.name : undefined} time="10:24" />
            <Bubble variant={variant}>{body}</Bubble>
          </MessageContent>
          <DemoActions />
        </Message>
      </div>
    );
  },
} satisfies Meta<typeof Message>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One message. Switch the alignment and the bubble look; hover it for the actions. */
export const Default: Story = {};

/** A conversation: day separators, groups, mentions, a reply quote, attachments, reactions and the unread line. */
export const Conversation: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <DemoConversation />
    </div>
  ),
};

/** Others' messages on the left with an avatar (`start`), your own on the right without one (`end`). */
export const Alignment: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <TheirMessage from="omar" time="11:02">
        <Bubble>The NOI forecast for Q4 is ready for review.</Bubble>
      </TheirMessage>
      <MyMessage time="11:05">
        <Bubble>Thanks, I will go through it after lunch.</Bubble>
      </MyMessage>
    </div>
  ),
};

/** Bubble looks: `muted` (others), `accent` (yours), `outline` (rich content), `danger` (failed to send). */
export const BubbleVariants: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xl">
      {bubbleVariants.map((variant) => (
        <Message key={variant} align={variant === 'accent' || variant === 'danger' ? 'end' : 'start'}>
          {variant !== 'accent' && variant !== 'danger' && <MessageAvatar />}
          <MessageContent>
            <Bubble variant={variant}>
              <span>
                <span className="font-medium">{variant}</span>: the lease amendment is signed.
              </span>
            </Bubble>
          </MessageContent>
        </Message>
      ))}
    </div>
  ),
};

/**
 * Consecutive messages from one sender form a `MessageGroup` (`gap-s`): the header shows on the first, the avatar on
 * the last, and earlier messages keep an empty avatar slot so the bubbles line up.
 */
export const Grouping: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <MessageGroup>
        <TheirMessage from="sarah" time="08:41" last={false}>
          <Bubble>Elevator 2 at Harbor Point is out of service again.</Bubble>
        </TheirMessage>
        <TheirMessage from="sarah" first={false} last={false}>
          <Bubble>The technician comes at 14:00.</Bubble>
        </TheirMessage>
        <TheirMessage from="sarah" first={false}>
          <Bubble>I put a notice in the lobby for the tenants.</Bubble>
        </TheirMessage>
      </MessageGroup>
      <MessageGroup>
        <MyMessage time="08:50">
          <Bubble>Thanks. Please log the cost under building B.</Bubble>
        </MyMessage>
        <MyMessage first={false}>
          <Bubble>And let me know if the warranty covers it.</Bubble>
        </MyMessage>
      </MessageGroup>
    </div>
  ),
};

/** Mentions show as `accent-muted` chips; mentions of you are `warning-muted`. */
export const Mentions: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <TheirMessage from="omar" time="13:20">
        <Bubble>
          {text('@Alex Morgan the budget variance is 6% over on maintenance. @Tom Becker do you have the invoices?')}
        </Bubble>
      </TheirMessage>
    </div>
  ),
};

/** A reply quotes the message it answers at the top of the bubble. */
export const Reply: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <MyMessage time="15:12">
        <Bubble>
          <MessageQuote name="Lena Fischer">
            The amendment needs a signature from both guarantors before Friday.
          </MessageQuote>
          Both have signed, I uploaded the copy to the lease documents.
        </Bubble>
      </MyMessage>
    </div>
  ),
};

/** Reactions under the bubble: `outline` badges, `accent-muted` where you reacted, then an add-reaction button. */
export const Reactions: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <TheirMessage
        from="david"
        time="17:30"
        reactions={
          <MessageReactions>
            <Reaction emoji="🎉" count={4} selected onClick={() => {}} />
            <Reaction emoji="👏" count={2} onClick={() => {}} />
            <Reaction emoji="🙌" count={1} onClick={() => {}} />
            <IconButton icon="happy" label="Add reaction" variant="ghost" size="xs" />
          </MessageReactions>
        }
      >
        <Bubble>Unit 4B is leased: 5 years, starting 1 January.</Bubble>
      </TheirMessage>
    </div>
  ),
};

/** Footers: edited, seen by, and a message that failed to send (`danger` bubble, reason and a retry action). */
export const Footers: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <TheirMessage from="maria" time="09:30" footer={<MessageFooter>Edited</MessageFooter>}>
        <Bubble>Updated: the inspection moved to Thursday.</Bubble>
      </TheirMessage>
      <MyMessage time="09:34" footer={<MessageFooter>Seen by Maria Lopez</MessageFooter>}>
        <Bubble>Works for me.</Bubble>
      </MyMessage>
      <MyMessage
        time="09:36"
        footer={
          <MessageFooter className="text-on-surface-danger">
            <Icon name="info" size={12} />
            Not sent: no connection
            <Button variant="ghost-action" size="s" leadingIcon="refresh">
              Retry
            </Button>
          </MessageFooter>
        }
      >
        <Bubble variant="danger">I will join the call from the site.</Bubble>
      </MyMessage>
    </div>
  ),
};

/** Separators: a day (`default`) and where unread messages start (`unread`). */
export const Separators: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxl">
      <MessageSeparator>Monday, 8 December</MessageSeparator>
      <MessageSeparator variant="unread">New messages</MessageSeparator>
    </div>
  ),
};
