import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { people } from '../../docs/examples/thread';
import { Mention, withMentions } from './Mention';
import { filterPeople, MentionSuggestions } from './MentionSuggestions';
import spec from './Mention.spec.md?raw';

const meta = {
  title: 'Components/Mention',
  component: Mention,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { name: 'Maria Lopez', self: false },
  argTypes: { name: { control: 'text' }, self: { control: 'boolean' } },
  render: (args) => (
    <p className="text-body-m text-on-surface">
      Please ask <Mention {...args} /> to confirm the move-in date.
    </p>
  ),
} satisfies Meta<typeof Mention>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Someone else (`accent-muted`) and you (`self`, `warning-muted`). */
export const Self: Story = {
  render: () => (
    <div className="flex flex-col gap-l text-body-m text-on-surface">
      <p>
        <Mention name="David Chen" /> sent the comparable leases.
      </p>
      <p>
        <Mention name="Alex Morgan" self /> please approve the counter offer.
      </p>
    </div>
  ),
};

/** `withMentions` turns every `@Name` of the known people in a text into a `Mention`. */
export const InText: Story = {
  render: () => (
    <p className="w-width30 text-body-m text-on-surface">
      {withMentions(
        '@Lena Fischer can you review the amendment? @Alex Morgan will sign once @Omar Haddad confirms the numbers.',
        people,
        'me',
      )}
    </p>
  ),
};

/** The suggestions list that opens while typing `@`. The highlighted person moves with the arrow keys. */
export const Suggestions: Story = {
  render: function Render() {
    const [active, setActive] = useState(0);
    return (
      <MentionSuggestions
        people={filterPeople(people, '')}
        activeIndex={active}
        onSelect={(p) => setActive(people.indexOf(p))}
      />
    );
  },
};

/** Filtered by what was typed after `@` ("ma": Maria Lopez). */
export const Filtered: Story = {
  render: () => <MentionSuggestions people={filterPeople(people, 'ma')} />,
};

/** Nothing matches. */
export const NoMatches: Story = {
  render: () => <MentionSuggestions people={filterPeople(people, 'zz')} />,
};
