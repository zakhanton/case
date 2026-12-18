import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import asset01 from '../../assets/photos/asset-01.jpg';
import asset04 from '../../assets/photos/asset-04.jpg';
import { Image, imagePlaceholders, imageSizes } from './Image';
import spec from './Image.spec.md?raw';

const meta = {
  title: 'Components/Image',
  component: Image,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { src: asset01, size: 'l', placeholder: 'asset' },
  argTypes: {
    size: { control: 'inline-radio', options: imageSizes },
    placeholder: { control: 'inline-radio', options: imagePlaceholders },
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A photo, cropped to fill. Clear `src` to see the placeholder. */
export const Default: Story = {};

const fixed = imageSizes.filter((s) => s !== 'fill');

/** Every size, with a photo and with each placeholder. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-xxl">
      {[
        { label: 'Photo', src: asset04, placeholder: 'asset' as const },
        { label: 'Asset placeholder', placeholder: 'asset' as const },
        { label: 'Image placeholder', placeholder: 'image' as const },
      ].map((row) => (
        <div key={row.label} className="flex items-end gap-xxl">
          <span className="w-40 text-body-s text-on-surface-muted">{row.label}</span>
          {fixed.map((size) => (
            <div key={size} className="flex flex-col items-center gap-s">
              <Image src={row.src} size={size} placeholder={row.placeholder} />
              <span className="text-caption text-on-surface-muted">{size}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

/**
 * Placeholders: `asset` (building) for asset and unit photos, `image` (crossed-out picture) for anything else. The
 * 1px `line` stroke follows the rounded corners.
 */
export const Placeholders: Story = {
  render: () => (
    <div className="flex items-center gap-xxl">
      <Image size="l" placeholder="asset" />
      <Image size="l" placeholder="image" />
    </div>
  ),
};

/** A photo that fails to load falls back to its placeholder. */
export const BrokenPhoto: Story = {
  args: { src: 'missing-photo.jpg', placeholder: 'asset' },
};

/** `fill`: the parent's size and shape, for previews inside a frame that clips them (here an 80px tall rounded box). */
export const Fill: Story = {
  render: () => (
    <div className="flex items-center gap-xxl">
      {[asset01, undefined].map((src, i) => (
        <div key={i} className="h-height5 w-40 overflow-hidden rounded-xl border border-line">
          <Image src={src} size="fill" />
        </div>
      ))}
    </div>
  ),
};
