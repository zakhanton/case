import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import asset01 from '../../assets/photos/asset-01.jpg';
import asset02 from '../../assets/photos/asset-02.jpg';
import { Image, imagePlaceholders } from './Image';
import spec from './Image.spec.md?raw';

const meta = {
  title: 'Components/Image',
  component: Image,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { src: asset01, placeholder: 'asset', iconSize: 16, className: 'size-height3' },
  argTypes: {
    placeholder: { control: 'inline-radio', options: imagePlaceholders },
    iconSize: { control: 'inline-radio', options: [12, 16, 20, 24, 32] },
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An asset photo, cropped to fill a 48px frame. */
export const Default: Story = {};

/** Without a picture: `surface-muted`, a 1px `line` stroke around the rounded corners and the icon for the kind of picture. */
export const Placeholders: Story = {
  render: () => (
    <div className="flex items-center gap-xxl">
      <div className="flex flex-col items-center gap-s text-body-s text-on-surface-muted">
        <Image placeholder="asset" iconSize={24} className="h-height3 w-height4" />
        Asset photo
      </div>
      <div className="flex flex-col items-center gap-s text-body-s text-on-surface-muted">
        <Image placeholder="image" iconSize={24} className="h-height3 w-height4" />
        Other image
      </div>
    </div>
  ),
};

/** A picture next to its placeholder at each frame size used in the library: 20px, 24px, 32px and 64 × 48px. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {[
        { frame: 'size-height1-25', icon: 12 as const },
        { frame: 'size-height1-5', icon: 16 as const },
        { frame: 'size-height2', icon: 16 as const },
        { frame: 'h-height3 w-height4', icon: 24 as const },
      ].map(({ frame, icon }) => (
        <div key={frame} className="flex items-center gap-xl">
          <Image src={asset02} placeholder="asset" iconSize={icon} className={frame} />
          <Image placeholder="asset" iconSize={icon} className={frame} />
          <Image placeholder="image" iconSize={icon} className={frame} />
        </div>
      ))}
    </div>
  ),
};

/** A URL that fails to load falls back to the placeholder. */
export const FailedToLoad: Story = {
  args: { src: 'missing-photo.jpg', className: 'h-height3 w-height4', iconSize: 24 },
};
