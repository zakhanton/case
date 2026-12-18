import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import asset01 from '../../assets/photos/asset-01.jpg';
import asset04 from '../../assets/photos/asset-04.jpg';
import { Image, imagePlaceholders, imageSizes } from './Image';
import spec from './Image.spec.md?raw';

const fixed = imageSizes.filter((s) => s !== 'fill');

const meta = {
  title: 'Components/Image',
  component: Image,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { src: asset01, size: 'l', placeholder: 'asset' },
  argTypes: {
    size: { control: 'inline-radio', options: imageSizes },
    placeholder: { control: 'inline-radio', options: imagePlaceholders },
  },
  render: (args) =>
    args.size === 'fill' ? (
      <div className="h-28 w-40 overflow-hidden rounded-lg border border-line">
        <Image {...args} />
      </div>
    ) : (
      <Image {...args} />
    ),
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An asset photo. Clear `src` to see the placeholder. */
export const Default: Story = {};

/** Every fixed size with a photo: `xs` 20px, `s` 24px, `m` 32px, `l` 64 × 48px. */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-xxl">
      {fixed.map((size) => (
        <div key={size} className="flex flex-col items-center gap-s">
          <Image src={asset04} size={size} />
          <span className="text-caption text-on-surface-muted">{size}</span>
        </div>
      ))}
    </div>
  ),
};

/** Without a picture: `asset` shows `building`, `image` shows `img-off`, at every size. */
export const Placeholders: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {imagePlaceholders.map((placeholder) => (
        <div key={placeholder} className="flex items-end gap-xxl">
          {fixed.map((size) => (
            <div key={size} className="flex flex-col items-center gap-s">
              <Image placeholder={placeholder} size={size} />
              <span className="text-caption text-on-surface-muted">
                {placeholder} {size}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** A picture that fails to load falls back to its placeholder. */
export const BrokenPicture: Story = {
  render: () => (
    <div className="flex gap-xxl">
      <Image src="missing-photo.jpg" size="l" placeholder="asset" />
      <Image src="missing-photo.jpg" size="l" placeholder="image" />
    </div>
  ),
};

/** `fill` takes its parent's box, as in an attachment preview; the parent clips the corners. */
export const Fill: Story = {
  render: () => (
    <div className="flex gap-xxl">
      <div className="h-28 w-40 overflow-hidden rounded-lg border border-line">
        <Image size="fill" src={asset01} />
      </div>
      <div className="h-28 w-40 overflow-hidden rounded-lg border border-line">
        <Image size="fill" />
      </div>
    </div>
  ),
};
