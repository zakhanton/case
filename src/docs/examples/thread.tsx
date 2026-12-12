// Shared example data for the thread components' stories: people and a conversation about an asset.
import type { ReactNode } from 'react';
import asset02 from '../../assets/photos/asset-02.jpg';
import asset05 from '../../assets/photos/asset-05.jpg';
import asset07 from '../../assets/photos/asset-07.jpg';
import {
  Attachment,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '../../components/Attachment';
import { Avatar } from '../../components/Avatar';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { withMentions, type MentionPerson } from '../../components/Mention';
import {
  Bubble,
  Message,
  MessageActions,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageQuote,
  MessageReactions,
  MessageSeparator,
  Reaction,
} from '../../components/Message';

export const photos = { asset02, asset05, asset07 };

export const people: MentionPerson[] = [
  { id: 'me', name: 'Alex Morgan', description: 'Portfolio manager' },
  { id: 'maria', name: 'Maria Lopez', description: 'Asset manager' },
  { id: 'david', name: 'David Chen', description: 'Leasing manager' },
  { id: 'sarah', name: 'Sarah Johnson', description: 'Property manager, Harbor Point' },
  { id: 'omar', name: 'Omar Haddad', description: 'Financial analyst' },
  { id: 'lena', name: 'Lena Fischer', description: 'Legal counsel' },
  { id: 'tom', name: 'Tom Becker', description: 'Facilities' },
];

export const person = (id: string) => people.find((p) => p.id === id)!;

/** Message text with mentions; mentions of "me" are highlighted. */
export const text = (s: string) => withMentions(s, people, 'me');

/** Hover actions every example message gets: react, reply, more. */
export function DemoActions() {
  return (
    <MessageActions>
      <IconButton icon="happy" label="Add reaction" variant="ghost" size="xs" />
      <IconButton icon="chat-alt" label="Reply" variant="ghost" size="xs" />
      <IconButton icon="meatballs-menu" label="More actions" variant="ghost" size="xs" />
    </MessageActions>
  );
}

/** A file attachment card for messages, opening the file. */
export function FileAttachment({ name, details }: { name: string; details: string }) {
  return (
    <Attachment>
      <AttachmentMedia>
        <Icon name="file-dock" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
        <AttachmentDescription>{details}</AttachmentDescription>
      </AttachmentContent>
      <AttachmentTrigger href="#" aria-label={`Open ${name}`} onClick={(e) => e.preventDefault()} />
      <AttachmentActions>
        <IconButton icon="download" label={`Download ${name}`} variant="ghost" size="xs" />
      </AttachmentActions>
    </Attachment>
  );
}

/** An image attachment card (vertical) for messages. */
export function ImageAttachment({ src, name, details }: { src: string; name: string; details: string }) {
  return (
    <Attachment orientation="vertical">
      <AttachmentMedia variant="image">
        <img src={src} alt="" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
        <AttachmentDescription>{details}</AttachmentDescription>
      </AttachmentContent>
      <AttachmentTrigger href="#" aria-label={`Open ${name}`} onClick={(e) => e.preventDefault()} />
    </Attachment>
  );
}

/** A message from someone else: header on the first of a group, avatar on the last. */
export function TheirMessage({
  from,
  time,
  first = true,
  last = true,
  children,
  reactions,
  footer,
}: {
  from: string;
  time?: string;
  first?: boolean;
  last?: boolean;
  children: ReactNode;
  reactions?: ReactNode;
  footer?: ReactNode;
}) {
  const p = person(from);
  return (
    <Message align="start">
      <MessageAvatar>{last && <Avatar name={p.name} src={p.avatar} size="m" />}</MessageAvatar>
      <MessageContent>
        {first && <MessageHeader name={p.name} time={time} />}
        {children}
        {reactions}
        {footer}
      </MessageContent>
      <DemoActions />
    </Message>
  );
}

/** One of your own messages. */
export function MyMessage({
  time,
  first = true,
  children,
  reactions,
  footer,
}: {
  time?: string;
  first?: boolean;
  children: ReactNode;
  reactions?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Message align="end">
      <MessageContent>
        {first && time && <MessageHeader time={time} />}
        {children}
        {reactions}
        {footer}
      </MessageContent>
      <DemoActions />
    </Message>
  );
}

/** A conversation about a lease renewal: separators, groups, mentions, a reply, attachments, reactions. */
export function DemoConversation() {
  return (
    <>
      <MessageSeparator>Yesterday</MessageSeparator>
      <MessageGroup>
        <TheirMessage from="maria" time="16:02" last={false}>
          <Bubble>
            {text('The anchor tenant at Harbor Point Plaza asked for a 5-year renewal at 4% below the current rent.')}
          </Bubble>
        </TheirMessage>
        <TheirMessage
          from="maria"
          first={false}
          reactions={
            <MessageReactions>
              <Reaction emoji="👀" count={2} />
            </MessageReactions>
          }
        >
          <Bubble>{text('@David Chen can you check comparable leases nearby before we reply?')}</Bubble>
        </TheirMessage>
      </MessageGroup>
      <TheirMessage from="david" time="16:40">
        <Bubble variant="outline">
          {text(
            'Comps attached. Market rent is about 2% under us, so 4% is too much. I would offer 2% with a 3-year term.',
          )}
          <AttachmentGroup layout="wrap">
            <FileAttachment name="harbor-point-comps.xlsx" details="XLSX · 184 KB" />
          </AttachmentGroup>
        </Bubble>
      </TheirMessage>
      <MessageSeparator>Today</MessageSeparator>
      <MyMessage
        time="09:12"
        reactions={
          <MessageReactions>
            <Reaction emoji="👍" count={3} selected onClick={() => {}} />
            <Reaction emoji="✅" count={1} onClick={() => {}} />
          </MessageReactions>
        }
        footer={<MessageFooter>Seen by Maria Lopez, David Chen</MessageFooter>}
      >
        <Bubble>
          <MessageQuote name="David Chen">I would offer 2% with a 3-year term.</MessageQuote>
          {text('Agreed. @Maria Lopez please send the counter offer, and @Lena Fischer review the amendment.')}
        </Bubble>
      </MyMessage>
      <MessageSeparator variant="unread">New messages</MessageSeparator>
      <MessageGroup>
        <TheirMessage from="sarah" time="10:05" last={false}>
          <Bubble>
            {text('@Alex Morgan photos from this morning’s walkthrough. Roof repair on building B is done.')}
          </Bubble>
        </TheirMessage>
        <TheirMessage from="sarah" first={false} footer={<MessageFooter>Edited</MessageFooter>}>
          <AttachmentGroup layout="wrap">
            <ImageAttachment src={asset02} name="building-b-roof.jpg" details="JPG · 2.1 MB" />
            <ImageAttachment src={asset05} name="lobby.jpg" details="JPG · 1.8 MB" />
          </AttachmentGroup>
        </TheirMessage>
      </MessageGroup>
    </>
  );
}
