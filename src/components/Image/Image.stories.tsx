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
  args: { src: asset01, alt: 'Cedar Point Plaza', size: 'l', placeholder: 'asset' },
  argTypes: {
    size: { control: 'inline-radio', options: imageSizes },
    placeholder: { control: 'inline-radio', options: imagePlaceholders },
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A property photo, cropped to fill the frame. Clear `src` in the controls to see the placeholder. */
export const Default: Story = {};

/** `xs` 20px, `s` 24px, `m` 32px square; `l` 64 × 48px. With a photo, and the placeholder of each size. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {[asset04, undefined].map((src, row) => (
        <div key={row} className="flex items-center gap-xl">
          {imageSizes.map((size) => (
            <Image key={size} src={src} size={size} placeholder="asset" />
          ))}
        </div>
      ))}
    </div>
  ),
};

/**
 * Placeholders, shown when there is no photo or it fails to load: `asset` (the Assets menu's `home` icon) where a
 * property photo belongs, `image` (`img-alt`) for any other picture. Both have the `line` stroke all around,
 * corners included.
 */
export const Placeholders: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {imagePlaceholders.map((placeholder) => (
        <div key={placeholder} className="flex items-center gap-xl">
          {imageSizes.map((size) => (
            <Image key={size} size={size} placeholder={placeholder} />
          ))}
          <span className="text-body-s text-on-surface-muted">{placeholder}</span>
        </div>
      ))}
    </div>
  ),
};

/** A photo that fails to load falls back to its placeholder. */
export const BrokenPhoto: Story = {
  args: { src: 'missing-photo.jpg', alt: '' },
};
