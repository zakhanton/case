import type { Meta, StoryObj } from '@storybook/react-vite';
import asset01 from '../../assets/photos/asset-01.jpg';
import asset04 from '../../assets/photos/asset-04.jpg';
import { specDescription } from '../../docs/spec';
import { Image, imagePlaceholders, imageSizes } from './Image';
import spec from './Image.spec.md?raw';

const framed = imageSizes.filter((s) => s !== 'fill');

const meta = {
  title: 'Components/Image',
  component: Image,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { src: asset01, size: 'l', placeholder: 'asset', alt: '' },
  argTypes: {
    size: { control: 'inline-radio', options: imageSizes },
    placeholder: { control: 'inline-radio', options: imagePlaceholders },
  },
} satisfies Meta<typeof Image>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `xs` 20px, `s` 24px, `m` 32px square, `l` 64 × 48px: photo, asset placeholder, image placeholder. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-xxl">
      {[asset04, undefined].map((src, row) =>
        (row === 0 ? ['asset' as const] : imagePlaceholders).map((placeholder) => (
          <div key={`${row}-${placeholder}`} className="flex items-center gap-xl">
            {framed.map((size) => (
              <Image key={size} src={src} size={size} placeholder={placeholder} />
            ))}
          </div>
        )),
      )}
    </div>
  ),
};

/** No photo (or a photo that fails to load): `home` for an asset, `img-box-off` for any other picture. */
export const Placeholders: Story = {
  render: () => (
    <div className="flex items-center gap-xl">
      <Image size="l" placeholder="asset" alt="Harbor View, no photo" />
      <Image size="l" placeholder="image" alt="No preview" />
      <Image size="l" placeholder="asset" src="missing.jpg" alt="Photo failed to load" />
    </div>
  ),
};

/** `fill`: takes its parent's size; the parent draws the frame (here a `line` stroke and `rounded-md`). */
export const Fill: Story = {
  render: () => (
    <div className="flex gap-xl">
      <div className="h-28 w-40 overflow-hidden rounded-md border border-line">
        <Image size="fill" src={asset01} />
      </div>
      <div className="h-28 w-40 overflow-hidden rounded-md border border-line">
        <Image size="fill" />
      </div>
    </div>
  ),
};
