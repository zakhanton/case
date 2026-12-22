import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Widget } from '../Widget';
import { Skeleton, SkeletonText, type SkeletonTextStyle } from './Skeleton';
import spec from './Skeleton.spec.md?raw';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { shape: 'block', className: 'h-height2 w-width15' },
  argTypes: { shape: { control: 'radio', options: ['block', 'circle'] } },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Block for text, buttons, cards and charts; circle for avatars. Sized with size tokens. */
export const Shapes: Story = {
  render: () => (
    <div className="flex items-center gap-xxl">
      <Skeleton className="h-height2 w-width15" />
      <Skeleton className="h-height2 w-24" />
      <Skeleton shape="circle" className="size-height2" />
      <Skeleton shape="circle" className="size-height1-5" />
    </div>
  ),
};

/** Around content: the hidden value gives the skeleton its size, so nothing moves while a new value loads. */
export const AroundContent: Story = {
  render: () => (
    <div className="flex items-center gap-xxl text-body-m text-on-surface">
      <span>€17.6M</span>
      <Skeleton>€17.6M</Skeleton>
      <span>Riverside Offices</span>
      <Skeleton>Riverside Offices</Skeleton>
    </div>
  ),
};

const styles: SkeletonTextStyle[] = ['h1', 'h2', 'h3', 'h4', 'h5', 'body-l', 'body-m', 'body-s', 'caps', 'caption'];

/** `SkeletonText` per text style: each line is as tall as the style's line height, so nothing moves when the text arrives. */
export const TextStyles: Story = {
  render: () => (
    <div className="grid max-w-width40 grid-cols-[auto_1fr] items-center gap-x-xxl gap-y-l">
      {styles.map((style) => (
        <div key={style} className="contents">
          <span className="text-body-s text-on-surface-muted">{style}</span>
          <SkeletonText textStyle={style} className="w-1/2" />
        </div>
      ))}
    </div>
  ),
};

/** Paragraphs: several lines, the last one shorter. */
export const Paragraph: Story = {
  render: () => <SkeletonText lines={4} className="max-w-width30" />,
};

/** List items: a circle for the avatar, then a title and a muted second line, like a double `Item`. */
export const ListItems: Story = {
  render: () => (
    <div className="flex max-w-width23 flex-col">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex h-height3 items-center gap-l px-l">
          <Skeleton shape="circle" className="size-height2" />
          <div className="flex flex-1 flex-col">
            <SkeletonText className="w-3/4" />
            <SkeletonText textStyle="body-s" className="w-1/2" />
          </div>
        </div>
      ))}
    </div>
  ),
};

/** Loading KPI cards and a chart widget, inside the real `Widget` frame. */
export const Cards: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-xxl">
      {[0, 1, 2].map((i) => (
        <Widget key={i} className="gap-l p-xxl">
          <SkeletonText className="w-1/2" />
          <SkeletonText textStyle="h2" className="w-2/3" />
          <SkeletonText textStyle="body-s" className="w-1/3" />
        </Widget>
      ))}
      <Widget className="col-span-3">
        <div className="flex h-height3 items-center px-xxl">
          <SkeletonText textStyle="h5" className="w-width15" />
        </div>
        <div className="px-xxl pb-xxl">
          <Skeleton className="h-64 w-full" />
        </div>
      </Widget>
    </div>
  ),
};
