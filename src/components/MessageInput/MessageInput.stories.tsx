import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { people, photos } from '../../docs/examples/thread';
import {
  Attachment,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '../Attachment';
import { IconButton } from '../Button';
import { Icon } from '../Icon';
import { Image } from '../Image';
import { MessageInput } from './MessageInput';
import spec from './MessageInput.spec.md?raw';

const meta = {
  title: 'Components/MessageInput',
  component: MessageInput,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { placeholder: 'Write a comment…', maxRows: 6, disabled: false, people, onAttach: () => {} },
  argTypes: {
    maxRows: { control: 'inline-radio', options: [3, 6, 10] },
    people: { control: false },
    attachments: { control: false },
    actions: { control: false },
  },
  render: (args) => (
    <div className="flex h-height40 w-width30 flex-col justify-end">
      <MessageInput {...args} />
    </div>
  ),
} satisfies Meta<typeof MessageInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Type `@` to mention someone; Enter sends, Shift+Enter adds a line. The field grows up to `maxRows`. */
export const Default: Story = {};

/** Typed text, with a mention picked from the list. */
export const WithText: Story = {
  args: { value: '@Maria Lopez can you send the counter offer today?' },
};

/** Files being added: a scrolling row of attachments above the text, each with a remove action. */
export const WithAttachments: Story = {
  render: function Render(args) {
    const [files, setFiles] = useState([
      { name: 'q3-rent-roll.pdf', details: 'PDF · 2.4 MB', state: 'done' as const },
      { name: 'facade-north.jpg', details: 'JPG · 3.1 MB', state: 'done' as const, src: photos.asset07 },
      { name: 'inspection-report.pdf', details: 'Uploading · 64%', state: 'uploading' as const },
      { name: 'site-video.mov', details: 'File is over 25 MB', state: 'error' as const },
    ]);
    const remove = (name: string) => setFiles((f) => f.filter((x) => x.name !== name));
    return (
      <div className="flex h-height40 w-width30 flex-col justify-end">
        <MessageInput
          {...args}
          hasAttachments={files.length > 0}
          attachments={
            files.length > 0 && (
              <AttachmentGroup aria-label="Attachments">
                {files.map((f) => (
                  <Attachment key={f.name} state={f.state} progress={64}>
                    <AttachmentMedia variant={f.src ? 'image' : 'icon'}>
                      {f.src ? <Image src={f.src} size="fill" /> : <Icon name="file-dock" />}
                    </AttachmentMedia>
                    <AttachmentContent>
                      <AttachmentTitle>{f.name}</AttachmentTitle>
                      <AttachmentDescription>{f.details}</AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                      {f.state === 'error' && (
                        <IconButton icon="refresh" label={`Retry ${f.name}`} variant="ghost" size="xs" />
                      )}
                      <IconButton
                        icon="close-round"
                        label={`Remove ${f.name}`}
                        variant="ghost"
                        size="xs"
                        onClick={() => remove(f.name)}
                      />
                    </AttachmentActions>
                  </Attachment>
                ))}
              </AttachmentGroup>
            )
          }
        />
      </div>
    );
  },
};

/** Without `people` and `onAttach`: a plain text box with the send button. */
export const Minimal: Story = {
  args: { people: undefined, onAttach: undefined, placeholder: 'Add a note…' },
};

/** Extra toolbar buttons go in `actions` (ghost `s` icon buttons). */
export const ExtraActions: Story = {
  args: {
    actions: <IconButton icon="link" label="Link a Record" variant="ghost" size="s" />,
  },
};

/** Disabled: the thread is archived or you can't comment. */
export const Disabled: Story = {
  args: { disabled: true, placeholder: 'This thread is archived' },
};
