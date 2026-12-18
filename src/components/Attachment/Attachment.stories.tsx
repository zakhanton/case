import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { photos } from '../../docs/examples/thread';
import { IconButton } from '../Button';
import { Icon } from '../Icon';
import { Image } from '../Image';
import {
  Attachment,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  attachmentOrientations,
  attachmentSizes,
  attachmentStates,
  AttachmentTitle,
  AttachmentTrigger,
  type AttachmentState,
} from './Attachment';
import spec from './Attachment.spec.md?raw';

const details: Record<AttachmentState, string> = {
  done: 'PDF · 2.4 MB',
  uploading: 'Uploading · 64%',
  error: 'File is over 25 MB',
};

const meta = {
  title: 'Components/Attachment',
  component: Attachment,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { state: 'done', size: 'm', orientation: 'horizontal', progress: 64 },
  argTypes: {
    state: { control: 'inline-radio', options: attachmentStates },
    size: { control: 'inline-radio', options: attachmentSizes },
    orientation: { control: 'inline-radio', options: attachmentOrientations },
    progress: { control: { type: 'range', min: 0, max: 100 } },
    children: { control: false },
  },
  render: (args) => {
    const vertical = args.orientation === 'vertical';
    const state = args.state ?? 'done';
    return (
      <Attachment {...args}>
        <AttachmentMedia variant={vertical ? 'image' : 'icon'}>
          {vertical ? (
            <Image size="fill" src={photos.asset07} />
          ) : (
            <Icon name="file-dock" size={args.size === 's' ? 12 : 16} />
          )}
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>{vertical ? 'facade-north.jpg' : 'lease-agreement-unit-4b.pdf'}</AttachmentTitle>
          <AttachmentDescription>{details[state]}</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          {state === 'error' && (
            <IconButton icon="refresh" label="Retry" variant={vertical ? 'outline' : 'ghost'} size="xs" />
          )}
          <IconButton icon="close-round" label="Remove" variant={vertical ? 'outline' : 'ghost'} size="xs" />
        </AttachmentActions>
      </Attachment>
    );
  },
} satisfies Meta<typeof Attachment>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A file in the message input, with a remove action. Try the states, sizes and orientation. */
export const Default: Story = {};

/** `done`, `uploading` (progress bar along the bottom edge) and `error` (`line-danger` stroke, reason, retry). */
export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-l">
      {attachmentStates.map((state) => (
        <Attachment key={state} state={state} progress={64}>
          <AttachmentMedia>
            <Icon name="file-dock" />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>q3-rent-roll.pdf</AttachmentTitle>
            <AttachmentDescription>{details[state]}</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            {state === 'error' && (
              <IconButton icon="refresh" label="Retry q3-rent-roll.pdf" variant="ghost" size="xs" />
            )}
            <IconButton icon="close-round" label="Remove q3-rent-roll.pdf" variant="ghost" size="xs" />
          </AttachmentActions>
        </Attachment>
      ))}
    </div>
  ),
};

/** Sizes `m` (two lines, height3) and `s` (one line, height2, title and details side by side). */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-l">
      {attachmentSizes.map((size) => (
        <Attachment key={size} size={size}>
          <AttachmentMedia>
            <Icon name="file-dock" size={size === 's' ? 12 : 16} />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>budget-2027.xlsx</AttachmentTitle>
            <AttachmentDescription>XLSX · 96 KB</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <IconButton icon="download" label="Download budget-2027.xlsx" variant="ghost" size="xs" />
          </AttachmentActions>
        </Attachment>
      ))}
    </div>
  ),
};

/** Images: `vertical` with an `image` preview; actions float over the image corner. */
export const Images: Story = {
  render: () => (
    <AttachmentGroup layout="wrap">
      {[
        { src: photos.asset02, name: 'building-b-roof.jpg', state: 'done' as const },
        { src: photos.asset05, name: 'lobby.jpg', state: 'uploading' as const },
        { src: photos.asset07, name: 'facade-north.jpg', state: 'error' as const },
      ].map((a) => (
        <Attachment key={a.name} orientation="vertical" state={a.state} progress={40}>
          <AttachmentMedia variant="image">
            <Image size="fill" src={a.src} />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{a.name}</AttachmentTitle>
            <AttachmentDescription>
              {a.state === 'error' ? 'Upload failed' : a.state === 'uploading' ? 'Uploading · 40%' : 'JPG · 2.1 MB'}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <IconButton icon="close-round" label={`Remove ${a.name}`} variant="outline" size="xs" />
          </AttachmentActions>
        </Attachment>
      ))}
    </AttachmentGroup>
  ),
};

/** `AttachmentTrigger` makes the whole card open the file; actions stay clickable above it. */
export const Clickable: Story = {
  render: () => (
    <Attachment>
      <AttachmentMedia>
        <Icon name="file-dock" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>harbor-point-comps.xlsx</AttachmentTitle>
        <AttachmentDescription>XLSX · 184 KB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentTrigger href="#" aria-label="Open harbor-point-comps.xlsx" onClick={(e) => e.preventDefault()} />
      <AttachmentActions>
        <IconButton icon="download" label="Download harbor-point-comps.xlsx" variant="ghost" size="xs" />
      </AttachmentActions>
    </Attachment>
  ),
};

/** `row` (default): one line that scrolls sideways with edge shades, as in the message input. */
export const GroupRow: Story = {
  render: () => (
    <div className="w-width30">
      <AttachmentGroup aria-label="Attachments">
        {['inspection-report.pdf', 'q3-rent-roll.pdf', 'budget-2027.xlsx', 'site-plan.pdf'].map((name) => (
          <Attachment key={name}>
            <AttachmentMedia>
              <Icon name="file-dock" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{name}</AttachmentTitle>
              <AttachmentDescription>PDF · 1.2 MB</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <IconButton icon="close-round" label={`Remove ${name}`} variant="ghost" size="xs" />
            </AttachmentActions>
          </Attachment>
        ))}
      </AttachmentGroup>
    </div>
  ),
};
